"use strict";

const { buyNote, sellNote, DETAIL_MAX } = require("./ksnote");
const { sellFloor } = require("./cost");

function clip(text) {
  const value = String(text || "");
  return value.length <= DETAIL_MAX ? value : value.slice(0, DETAIL_MAX);
}

function plainBuy(name) {
  return clip("💖✨ buying ✨ say: !sell " + name);
}

function plainSell(name) {
  return clip("🌸 selling 🌸 say: !buy " + name);
}

function decorate(plan, prices, costs, now, keyRef) {
  const bySku = new Map((prices || []).map((row) => [String(row.sku), row]));
  for (const bot of plan.bots || []) {
    for (const listing of bot.listings || []) {
      const price = bySku.get(listing.sku) || {};
      const cost = costs.get(listing.sku);
      if (listing.buy) {
        listing.buy.note = listing.killstreak
          ? buyNote({
            name: listing.name,
            baseRef: price.baseBuyRef || price.buyRef || listing.buy.ref,
            combos: price.combos || [],
            keyRef,
          })
          : plainBuy(listing.name);
      }
      for (const sell of listing.sells || []) {
        const floor = sellFloor(cost, sell.ref, now);
        if (floor.locked) sell.ref = floor.ref;
        sell.locked = floor.locked;
        sell.note = listing.killstreak
          ? sellNote({
            name: listing.name,
            effect: sell.effect,
            sheen: sell.sheen,
            ref: sell.ref,
            keyRef,
          })
          : plainSell(listing.name);
      }
    }
  }
  return plan;
}

module.exports = { decorate, plainBuy, plainSell };
