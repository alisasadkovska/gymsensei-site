// Visitor counter: Cloudflare Web Analytics, no cookies.
// Paste the site token here (Cloudflare → Web Analytics → your site).
// Empty = nothing is loaded or counted.
var TOKEN = "10f925fec0d0490191dbf77e454dabde";

if (TOKEN && location.hostname === "gymsensei.fitness") {
  var s = document.createElement("script");
  s.type = "module";
  // spa=false: the web app counts as one visit, not one per tab.
  s.src = "https://static.cloudflareinsights.com/beacon.min.js?token=" + TOKEN + "&spa=false";
  document.head.appendChild(s);
}
