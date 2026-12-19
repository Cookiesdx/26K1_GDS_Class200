const P = require('./parsing');
const { TYPE_INFO } = require('./constants');

function shape(r, { full = false } = {}) {
  const hours = P.parseHours(r.opening_hours);
  const tickets = P.parseTickets(r.ticket_prices);
  const status = P.openStatus(hours);
  const out = {
    id: Number(r.id), name: r.name, type: r.type, address: r.address, website: r.website,
    lat: Number(r.lat), lng: Number(r.lng), cover: r.cover || null, exhibitCount: r.exhibit_count,
    hoursSummary: P.hoursSummary(hours), ticketSummary: P.ticketSummary(tickets), open: status,
    buses: P.busRoutes(r.bus_route),
    note: r.note || null,
    summary: `Bảo tàng chủ đề ${(TYPE_INFO[r.type] || {}).blurb || r.type}${r.exhibit_count ? `, giới thiệu ${r.exhibit_count} hiện vật tiêu biểu` : ''}.`,
  };
  if (r.distance_m != null) out.distanceM = Math.round(Number(r.distance_m));
  if (r.bearing != null) out.bearing = Number(r.bearing);
  if (r.line) out.line = JSON.parse(r.line);
  if (full) {
    out.hours = hours; out.closedDays = P.closedDays(hours); out.tickets = tickets;
    out.services = P.parseServices(r.services);
  }
  return out;
}

function adminListItem(r) {
  const hours = P.parseHours(r.opening_hours);
  return {
    id: Number(r.id), name: r.name, type: r.type, address: r.address, website: r.website,
    lat: r.lat == null ? null : Number(r.lat), lng: r.long == null ? null : Number(r.long),
    hoursSummary: P.hoursSummary(hours), ticketSummary: P.ticketSummary(P.parseTickets(r.ticket_prices)),
    exhibitCount: r.exhibit_count, busRoute: r.bus_route, note: r.note,
  };
}

module.exports = { shape, adminListItem };
