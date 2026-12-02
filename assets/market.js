// Suggested material prices, in groschen, taken from the KCDRoleplay auction houses (the
// average price of the last 7 days of sales). It is a snapshot, not a live feed, written by
// scripts/add-market-week.js from the server's realm data, by hand or by the daily GitHub job
// (.github/workflows/market-sync.yml; see CONTRIBUTING.md). Wool is capped at the hides price.
// Prices you type on the Prices page always win over these.
const MARKET={date:"2026-12-02",src:"KCDRoleplay auction houses, 7-day average sale price",p:{
O:5,C:2,K:8,A:44,G:24,L:6,H:10,N:4,R:9,W:6,F:20,V:3685,P:405,U:902,M:3347,D:9,E:9,T:20,charcoal:3,cobwebs:4,
tusks:16,yew:1239,rantlers:430,rcrystal:56,barley:9,hops:5,grapes:5,honey:10,amber:106,oak:43,aseeds:81,
plums:5,chamomile:4,sage:4,belladonna:11,ginger:32,elder:4,mandrake:2,amandrake:84,flax:8,hay:5,carrots:6,
egg:3,roach:3,onions:6,cabbage:6,hare:4,milk:11,chicken:5,venison:4,carp:6,eel:8,pike:9,boar:6,hempf:9,pork:10,
beef:14,wool:10,weld:8,woad:9,madder:10}};
