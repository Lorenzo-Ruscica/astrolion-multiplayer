/* ==========================================================================
   ASTROLION — Motore Rete Multiplayer Serverless in Tempo Reale
   Trasporto ibrido: MQTT 3.1.1 binario puro su WebSocket TLS (Internet globale)
   + BroadcastChannel istantaneo (multi-scheda / offline locale) con deduplica.
   Zero backend da installare: funziona da file://, localhost, Vercel, GitHub Pages.
   ========================================================================== */
(function () {
  "use strict";

  const BROKERS = [
    { name: "EMQX Cloud", url: "wss://broker.emqx.io:8084/mqtt" },
    { name: "HiveMQ Cloud", url: "wss://broker.hivemq.com:8884/mqtt" },
    { name: "Mosquitto TLS", url: "wss://test.mosquitto.org:8081/mqtt" }
  ];

  const TOPIC_PREFIX = "astrolion/it/v1/";
  const DIRECTORY_TOPIC = TOPIC_PREFIX + "directory";
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function randomId(prefix) {
    return (prefix || "p") + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function generateRoomCode() {
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    }
    return out;
  }

  // Codifica lunghezza variabile MQTT (1..4 byte)
  function encodeVarLen(len) {
    const bytes = [];
    let x = len;
    do {
      let encodedByte = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) encodedByte = encodedByte | 128;
      bytes.push(encodedByte);
    } while (x > 0);
    return bytes;
  }

  function encodeUtf8Field(str) {
    const b = encoder.encode(str);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }

  function concatBuffers(arrays) {
    let total = 0;
    for (let i = 0; i < arrays.length; i++) total += arrays[i].length;
    const res = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < arrays.length; i++) {
      res.set(arrays[i], offset);
      offset += arrays[i].length;
    }
    return res;
  }

  function buildConnectPacket(clientId) {
    const protoName = encodeUtf8Field("MQTT");
    const headerVars = new Uint8Array([
      0x04, // Protocol Level 4 (MQTT 3.1.1)
      0x02, // Clean Session
      0x00, 0x1e // Keepalive 30s
    ]);
    const cid = encodeUtf8Field(clientId);
    const body = concatBuffers([protoName, headerVars, cid]);
    const fixed = new Uint8Array([0x10].concat(encodeVarLen(body.length)));
    return concatBuffers([fixed, body]);
  }

  function buildSubscribePacket(packetId, topic) {
    const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
    const top = encodeUtf8Field(topic);
    const qos = new Uint8Array([0x00]);
    const body = concatBuffers([pid, top, qos]);
    const fixed = new Uint8Array([0x82].concat(encodeVarLen(body.length)));
    return concatBuffers([fixed, body]);
  }

  function buildUnsubscribePacket(packetId, topic) {
    const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
    const top = encodeUtf8Field(topic);
    const body = concatBuffers([pid, top]);
    const fixed = new Uint8Array([0xa2].concat(encodeVarLen(body.length)));
    return concatBuffers([fixed, body]);
  }

  function buildPublishPacket(topic, jsonStr) {
    const top = encodeUtf8Field(topic);
    const payload = encoder.encode(jsonStr);
    const body = concatBuffers([top, payload]);
    const fixed = new Uint8Array([0x30].concat(encodeVarLen(body.length)));
    return concatBuffers([fixed, body]);
  }

  // Stato interno rete
  const myPeerId = randomId("pilot");
  let ws = null;
  let brokerIdx = 0;
  let mqttReady = false;
  let rxBuffer = new Uint8Array(0);
  let nextPacketId = 1;
  let pingInterval = null;
  let connectTimeout = null;
  let reconnectTimeout = null;

  const subscribedTopics = Object.create(null);
  const topicHandlers = Object.create(null);
  const seenMsgIds = new Set();
  const seenQueue = [];
  let statusCallback = null;

  // Trasporto istantaneo locale tra schede dello stesso browser
  let bc = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel("astrolion_mp_v1");
      bc.onmessage = function (ev) {
        if (ev && ev.data && ev.data.topic && ev.data.envelope) {
          dispatchEnvelope(ev.data.topic, ev.data.envelope);
        }
      };
    }
  } catch (e) {
    bc = null;
  }

  function markSeen(id) {
    if (!id) return false;
    if (seenMsgIds.has(id)) return true;
    seenMsgIds.add(id);
    seenQueue.push(id);
    if (seenQueue.length > 600) {
      const old = seenQueue.shift();
      seenMsgIds.delete(old);
    }
    return false;
  }

  function notifyStatus(state, label) {
    if (statusCallback) {
      statusCallback(state, label);
    }
  }

  function dispatchEnvelope(topic, envelope) {
    if (!envelope || !envelope.msgId) return;
    if (!subscribedTopics[topic]) return;
    if (markSeen(envelope.msgId)) return;

    const list = topicHandlers[topic];
    if (list && list.length) {
      for (let i = 0; i < list.length; i++) {
        try {
          list[i](envelope.data, envelope.senderId);
        } catch (err) {
          console.error("[AstroNet] Errore handler:", err);
        }
      }
    }
  }

  function parseIncomingFrames() {
    while (rxBuffer.length >= 2) {
      const byte1 = rxBuffer[0];
      const msgType = byte1 >> 4;

      let multiplier = 1;
      let remLen = 0;
      let idx = 1;
      let encodedByte = 0;
      let incomplete = false;

      do {
        if (idx >= rxBuffer.length) {
          incomplete = true;
          break;
        }
        encodedByte = rxBuffer[idx++];
        remLen += (encodedByte & 127) * multiplier;
        multiplier *= 128;
      } while ((encodedByte & 128) !== 0 && idx < 5);

      if (incomplete) return;
      const totalFrameLen = idx + remLen;
      if (rxBuffer.length < totalFrameLen) return;

      const frameBody = rxBuffer.slice(idx, totalFrameLen);
      rxBuffer = rxBuffer.slice(totalFrameLen);

      if (msgType === 2) {
        // CONNACK
        if (frameBody.length >= 2 && frameBody[1] === 0) {
          mqttReady = true;
          if (connectTimeout) {
            clearTimeout(connectTimeout);
            connectTimeout = null;
          }
          notifyStatus("online", "ONLINE · " + BROKERS[brokerIdx].name.toUpperCase());
          // Ri-sottoscrivi tutti i topic attivi
          Object.keys(subscribedTopics).forEach(function (t) {
            sendRaw(buildSubscribePacket(nextPacketId++, t));
          });
        }
      } else if (msgType === 3) {
        // PUBLISH
        if (frameBody.length < 2) continue;
        const topicLen = (frameBody[0] << 8) | frameBody[1];
        let pos = 2 + topicLen;
        if (pos > frameBody.length) continue;
        const topic = decoder.decode(frameBody.slice(2, pos));
        const qos = (byte1 >> 1) & 0x03;
        if (qos > 0) pos += 2;
        const jsonText = decoder.decode(frameBody.slice(pos));
        try {
          const envelope = JSON.parse(jsonText);
          dispatchEnvelope(topic, envelope);
        } catch (e) {
          // ignora pacchetti malformati
        }
      }
    }
  }

  function sendRaw(bytes) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(bytes);
      } catch (e) {}
    }
  }

  function cleanupSocket() {
    mqttReady = false;
    rxBuffer = new Uint8Array(0);
    if (pingInterval) {
      clearInterval(pingInterval);
      pingInterval = null;
    }
    if (connectTimeout) {
      clearTimeout(connectTimeout);
      connectTimeout = null;
    }
    if (ws) {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      try { ws.close(); } catch (e) {}
      ws = null;
    }
  }

  function scheduleFailover() {
    cleanupSocket();
    notifyStatus("local", bc ? "RETE LOCALE · RICONNESSIONE CLOUD..." : "RICONNESSIONE...");
    if (reconnectTimeout) clearTimeout(reconnectTimeout);
    reconnectTimeout = setTimeout(function () {
      brokerIdx = (brokerIdx + 1) % BROKERS.length;
      connectCloud();
    }, 1400);
  }

  function connectCloud() {
    cleanupSocket();
    const broker = BROKERS[brokerIdx];
    notifyStatus("connecting", "CONNESSIONE " + broker.name.toUpperCase() + "...");

    try {
      ws = new WebSocket(broker.url, "mqtt");
      ws.binaryType = "arraybuffer";
    } catch (e) {
      scheduleFailover();
      return;
    }

    connectTimeout = setTimeout(function () {
      if (!mqttReady) {
        scheduleFailover();
      }
    }, 4200);

    ws.onopen = function () {
      sendRaw(buildConnectPacket("astro_" + myPeerId));
      pingInterval = setInterval(function () {
        if (mqttReady) {
          sendRaw(new Uint8Array([0xc0, 0x00])); // PINGREQ
        }
      }, 18000);
    };

    ws.onmessage = function (ev) {
      if (ev.data instanceof ArrayBuffer) {
        const chunk = new Uint8Array(ev.data);
        rxBuffer = concatBuffers([rxBuffer, chunk]);
        parseIncomingFrames();
      }
    };

    ws.onerror = function () {
      if (!mqttReady) scheduleFailover();
    };

    ws.onclose = function () {
      scheduleFailover();
    };
  }

  const AstroNet = {
    peerId: myPeerId,
    DIRECTORY_TOPIC: DIRECTORY_TOPIC,
    generateRoomCode: generateRoomCode,

    roomTopic: function (code) {
      return TOPIC_PREFIX + "room/" + String(code || "").toUpperCase();
    },

    init: function (onStatusChange) {
      statusCallback = onStatusChange;
      connectCloud();
    },

    isCloudOnline: function () {
      return mqttReady;
    },

    subscribe: function (topic, handler) {
      subscribedTopics[topic] = true;
      if (!topicHandlers[topic]) {
        topicHandlers[topic] = [];
      }
      if (topicHandlers[topic].indexOf(handler) === -1) {
        topicHandlers[topic].push(handler);
      }
      if (mqttReady) {
        sendRaw(buildSubscribePacket(nextPacketId++, topic));
      }
    },

    unsubscribe: function (topic, handler) {
      if (!topicHandlers[topic]) return;
      if (handler) {
        topicHandlers[topic] = topicHandlers[topic].filter(function (h) { return h !== handler; });
      } else {
        topicHandlers[topic] = [];
      }
      if (topicHandlers[topic].length === 0) {
        delete subscribedTopics[topic];
        delete topicHandlers[topic];
        if (mqttReady) {
          sendRaw(buildUnsubscribePacket(nextPacketId++, topic));
        }
      }
    },

    publish: function (topic, data, loopbackToSelf) {
      const envelope = {
        msgId: randomId("m"),
        senderId: myPeerId,
        ts: Date.now(),
        data: data
      };

      if (!loopbackToSelf) {
        markSeen(envelope.msgId);
      } else {
        dispatchEnvelope(topic, envelope);
      }

      // 1. Invia su BroadcastChannel locale (0ms tra schede locali)
      if (bc) {
        try {
          bc.postMessage({ topic: topic, envelope: envelope });
        } catch (e) {}
      }

      // 2. Invia sul relay Cloud WebSocket MQTT (globale tra dispositivi diversi)
      if (mqttReady) {
        sendRaw(buildPublishPacket(topic, JSON.stringify(envelope)));
      }
    }
  };

  window.AstroNet = AstroNet;
})();
