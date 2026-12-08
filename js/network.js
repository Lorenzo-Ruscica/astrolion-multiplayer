/* ==========================================================================
   ASTROLION — Motore Rete Multiplayer Multi-Broker (Alta Affidabilità)
   Connessione parallela a più broker MQTT over WSS (incl. porta 443) +
   BroadcastChannel locale. Basta 1 broker attivo per essere subito ONLINE
   e i pacchetti vengono deduplicati automaticamente tramite msgId.
   ========================================================================== */
(function () {
  "use strict";

  const BROKERS = [
    { id: "emqx",    name: "EMQX",    url: "wss://broker.emqx.io:8084/mqtt" },
    { id: "hivemq",  name: "HiveMQ",  url: "wss://broker.hivemq.com:8884/mqtt" },
    { id: "eclipse", name: "Eclipse", url: "wss://mqtt.eclipseprojects.io:443/mqtt" }
  ];

  const TOPIC_PREFIX = "astrolion/it/v1/";
  const DIRECTORY_TOPIC = TOPIC_PREFIX + "directory";
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function randomAlnum(len) {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let out = "";
    for (let i = 0; i < len; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function randomId(prefix) {
    return (prefix || "p") + randomAlnum(10);
  }

  function generateRoomCode() {
    let out = "";
    for (let i = 0; i < 4; i++) {
      out += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    }
    return out;
  }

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
    const headerVars = new Uint8Array([0x04, 0x02, 0x00, 0x1e]); // MQTT 3.1.1, clean session, 30s keepalive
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

  // Stato globale rete
  const myPeerId = randomId("p");
  const subscribedTopics = Object.create(null);
  const topicHandlers = Object.create(null);
  const seenMsgIds = new Set();
  const seenQueue = [];
  let statusCallback = null;
  let lastNotifiedState = "";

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
    if (seenQueue.length > 800) {
      const old = seenQueue.shift();
      seenMsgIds.delete(old);
    }
    return false;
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

  // ==================== CONNESSIONI BROKER PARALLELE ====================
  const links = BROKERS.map(function (b) {
    return {
      cfg: b,
      ws: null,
      ready: false,
      rxBuffer: new Uint8Array(0),
      packetId: 1,
      pingTimer: null,
      connectTimer: null,
      reconnectTimer: null,
      retryDelay: 1800
    };
  });

  function updateGlobalStatus() {
    const onlineCount = links.filter(function (l) { return l.ready; }).length;
    let state = "connecting";
    let label = "Connessione...";
    if (onlineCount > 0) {
      state = "online";
      label = "Online";
    } else if (bc) {
      state = "local";
      label = "Locale";
    }
    if (state !== lastNotifiedState) {
      lastNotifiedState = state;
      if (statusCallback) statusCallback(state, label);
    }
  }

  function sendRawLink(link, bytes) {
    if (link.ws && link.ws.readyState === WebSocket.OPEN) {
      try {
        link.ws.send(bytes);
      } catch (e) {}
    }
  }

  function parseFramesForLink(link) {
    while (link.rxBuffer.length >= 2) {
      const byte1 = link.rxBuffer[0];
      const msgType = byte1 >> 4;

      let multiplier = 1;
      let remLen = 0;
      let idx = 1;
      let encodedByte = 0;
      let incomplete = false;

      do {
        if (idx >= link.rxBuffer.length) {
          incomplete = true;
          break;
        }
        encodedByte = link.rxBuffer[idx++];
        remLen += (encodedByte & 127) * multiplier;
        multiplier *= 128;
      } while ((encodedByte & 128) !== 0 && idx < 5);

      if (incomplete) return;
      const totalFrameLen = idx + remLen;
      if (link.rxBuffer.length < totalFrameLen) return;

      const frameBody = link.rxBuffer.slice(idx, totalFrameLen);
      link.rxBuffer = link.rxBuffer.slice(totalFrameLen);

      if (msgType === 2) {
        // CONNACK
        if (frameBody.length >= 2 && frameBody[1] === 0) {
          link.ready = true;
          link.retryDelay = 1800;
          if (link.connectTimer) {
            clearTimeout(link.connectTimer);
            link.connectTimer = null;
          }
          updateGlobalStatus();
          Object.keys(subscribedTopics).forEach(function (t) {
            sendRawLink(link, buildSubscribePacket(link.packetId++, t));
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
        } catch (e) {}
      }
    }
  }

  function cleanupLink(link) {
    link.ready = false;
    link.rxBuffer = new Uint8Array(0);
    if (link.pingTimer) { clearInterval(link.pingTimer); link.pingTimer = null; }
    if (link.connectTimer) { clearTimeout(link.connectTimer); link.connectTimer = null; }
    if (link.ws) {
      link.ws.onopen = null;
      link.ws.onmessage = null;
      link.ws.onerror = null;
      link.ws.onclose = null;
      try { link.ws.close(); } catch (e) {}
      link.ws = null;
    }
  }

  function scheduleLinkReconnect(link) {
    cleanupLink(link);
    updateGlobalStatus();
    if (link.reconnectTimer) return;
    const wait = link.retryDelay;
    link.retryDelay = Math.min(9000, Math.round(link.retryDelay * 1.5));
    link.reconnectTimer = setTimeout(function () {
      link.reconnectTimer = null;
      connectLink(link);
    }, wait);
  }

  function connectLink(link) {
    cleanupLink(link);
    try {
      link.ws = new WebSocket(link.cfg.url, "mqtt");
      link.ws.binaryType = "arraybuffer";
    } catch (e) {
      scheduleLinkReconnect(link);
      return;
    }

    link.connectTimer = setTimeout(function () {
      if (!link.ready) {
        scheduleLinkReconnect(link);
      }
    }, 5500);

    link.ws.onopen = function () {
      // ClientID breve alfanumerico (<= 18 caratteri, conforme al 100% a MQTT 3.1.1)
      const cid = "as" + link.cfg.id.slice(0, 2) + randomAlnum(10);
      sendRawLink(link, buildConnectPacket(cid));
      link.pingTimer = setInterval(function () {
        if (link.ready) {
          sendRawLink(link, new Uint8Array([0xc0, 0x00])); // PINGREQ
        }
      }, 18000);
    };

    link.ws.onmessage = function (ev) {
      if (ev.data instanceof ArrayBuffer) {
        const chunk = new Uint8Array(ev.data);
        link.rxBuffer = concatBuffers([link.rxBuffer, chunk]);
        parseFramesForLink(link);
      }
    };

    link.ws.onerror = function () {
      if (!link.ready) scheduleLinkReconnect(link);
    };

    link.ws.onclose = function () {
      scheduleLinkReconnect(link);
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
      if (statusCallback) statusCallback("connecting", "Connessione...");
      links.forEach(connectLink);
    },

    isCloudOnline: function () {
      return links.some(function (l) { return l.ready; });
    },

    subscribe: function (topic, handler) {
      subscribedTopics[topic] = true;
      if (!topicHandlers[topic]) {
        topicHandlers[topic] = [];
      }
      if (topicHandlers[topic].indexOf(handler) === -1) {
        topicHandlers[topic].push(handler);
      }
      links.forEach(function (l) {
        if (l.ready) {
          sendRawLink(l, buildSubscribePacket(l.packetId++, topic));
        }
      });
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
        links.forEach(function (l) {
          if (l.ready) {
            sendRawLink(l, buildUnsubscribePacket(l.packetId++, topic));
          }
        });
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

      if (bc) {
        try {
          bc.postMessage({ topic: topic, envelope: envelope });
        } catch (e) {}
      }

      const jsonStr = JSON.stringify(envelope);
      const pkt = buildPublishPacket(topic, jsonStr);
      links.forEach(function (l) {
        if (l.ready) {
          sendRawLink(l, pkt);
        }
      });
    }
  };

  window.AstroNet = AstroNet;
})();
