// Listens to AISStream for a minute and saves the last position of each ship.
import { writeFileSync } from 'node:fs';
const ships = new Map();
const ws = new WebSocket('wss://stream.aisstream.io/v0/stream');
ws.onopen = () => ws.send(JSON.stringify({ APIKey: process.env.AIS, BoundingBoxes: [[[-90, -180], [90, 180]]], FilterMessageTypes: ['PositionReport'] }));
ws.onmessage = async (e) => {
  const m = JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text());
  const p = m.Message?.PositionReport;
  if (p) ships.set(m.MetaData.MMSI, [String(m.MetaData.ShipName ?? '').trim(), p.Latitude, p.Longitude, p.Sog, p.Cog]);
};
setTimeout(() => {
  if (ships.size) writeFileSync('ships.json', JSON.stringify({ time: Date.now() / 1000, ships: [...ships.values()].slice(0, 8000) }));
  console.log(`${ships.size} ships`);
  process.exit(0);
}, 60000);
