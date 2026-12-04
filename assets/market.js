// Suggested material prices, in groschen, taken from the KCDRoleplay auction houses (the
// average price of the last 7 days of sales). It is a snapshot, not a live feed, written by
// scripts/add-market-week.js from the server's realm data, by hand or by the daily GitHub job
// (.github/workflows/market-sync.yml; see CONTRIBUTING.md). Wool is capped at the hides price.
// Prices you type on the Prices page always win over these.
const MARKET={date:"2026-12-04",src:"KCDRoleplay auction houses, 7-day average sale price",p:{
O:5,C:2,K:8,A:42,G:22,L:6,H:10,N:4,R:9,W:6,F:19,V:3845,P:431,U:908,M:3317,D:9,E:9,T:23,charcoal:3,cobwebs:4,
tusks:17,yew:1101,rantlers:399,rcrystal:54,barley:8,hops:5,grapes:5,honey:9,amber:109,oak:44,aseeds:88,plums:5,
chamomile:4,sage:4,belladonna:11,ginger:34,elder:4,mandrake:2,amandrake:87,flax:8,hay:6,carrots:5,egg:4,
roach:3,onions:7,cabbage:6,hare:4,milk:10,chicken:4,venison:5,carp:6,eel:8,pike:8,boar:7,hempf:9,pork:9,
beef:18,wool:10,weld:7,woad:7,madder:6,v:15}};
