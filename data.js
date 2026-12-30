// Plan data. Positions: OpenStreetMap. Hours and distances: Dream Vision Guest House guide.
const HOME_LL = [20.7163,70.9841], HOME_Q = 'PX8M+GJ Diu';
const STOPS = [
  {id:'start', h:10, title:'Pick up the scooty', ll:HOME_LL, q:HOME_Q, note:'Call Javed or Shailesh, numbers are in Kit. Ask to keep it until 11 AM tomorrow. Carry your licence and fill up.', meta:'Rooms open at 12 PM'},
  {id:'khukri-museum', h:10.25, title:'INS Khukri Museum', ll:[20.7192,70.9897], q:'INS Khukri Museum Diu', note:'Naval war memorial and museum on the waterfront.', meta:'Open 8–1 and 2–7', stay:'30 min'},
  {id:'stpaul', h:10.8333, title:'St. Paul’s Church', ll:[20.7148,70.9907], q:"St. Paul's Church Diu", note:'Portuguese church. Diu Museum, inside St. Thomas Church, is two minutes away.', meta:'Open 9–6', stay:'40 min'},
  {id:'fort', h:11.5833, title:'Diu Fort', ll:[20.7136,70.9963], q:'Diu Fort', note:'Walk the walls the Portuguese held for 426 years, with sea on three sides.', meta:'Open 8–5', stay:'1 hr'},
  {id:'lunch', h:12.75, title:'Lunch at O’Coqueiro', ll:[20.71587,70.98877], q:"O'Coqueiro Restaurant Diu", note:'Portuguese plates and seafood in the old quarter. More places are under Food.', meta:'Listed 8–9, call first', stay:'1 hr'},
  {id:'naida', h:14, title:'Naida Caves', ll:[20.7110,70.9808], q:'Naida Caves Diu', note:'Light falls through gaps in the rock. Zampa Gate is a short ride from here.', meta:'Open 9–5', stay:'45 min'},
  {id:'gangeshwar', h:15, title:'Gangeshwar Temple', ll:[20.7075,70.9667], q:'Gangeshwar Mahadev Temple Diu', note:'Five Shivalingas among the rocks, washed by the sea. Parsi Bangli nearby is outside viewing only.', meta:'Check the tide', stay:'40 min'},
  {id:'nagoa', h:15.75, title:'Nagoa Beach', ll:[20.7067,70.9192], q:'Nagoa Beach Diu', note:'Hoka palms, soft sand and water sports, if the weather allows.', meta:'Water sports until 6', stay:'1 hr 15'},
  {id:'sunset', h:17.75, title:'Sunset at INS Khukri Point', ll:[20.7030,70.9768], q:'INS Khukri Memorial Sunset Point Diu', note:'The sun drops around 6:15. Chakratirth’s rocky shore is right beside it.', meta:'Be there by 6', stay:'45 min'},
  {id:'jallandhar', h:18.6667, title:'Jallandhar Beach', ll:[20.7101,70.9874], q:'Jallandhar Beach Diu', note:'Last light on a peaceful beach, on the way back into town.', stay:'20 min'},
  {id:'heritage', h:19.25, title:'Heritage Walk', ll:[20.7186,70.9811], q:'Diu Bus Stand', note:'Park at the bus stand. Walk the Portuguese lanes and the old city wall.', stay:'45 min'},
  {id:'dinner', h:20, title:'Dinner at Apana', ll:[20.71868,70.98849], q:'Apana Foodland Diu', note:'By the waterfront. Reviews are mixed, and The Cats Eye is the better rated backup.', meta:'Check it is open', stay:'1 hr 15'},
  {id:'park', h:21.5, title:'Park up and sleep', ll:HOME_LL, q:HOME_Q, note:'Lock the scooty, parking is not supervised. Quiet hours start at 11. Set an alarm for 5:15.', meta:'End of day one'},
  {id:'d2start', day:2, h:29.6667, title:'Ride west in the dark', ll:HOME_LL, q:HOME_Q, note:'12 km to Vanakbara. Sunrise is around 7:20, so go slow with lights on and a jacket.'},
  {id:'vanakbara', day:2, h:30.0833, title:'Vanakbara fishing village', ll:[20.7166,70.8768], q:'Vanakbara Fish Market Diu', note:'A working fishing village, at its best in the first hour of the morning.', meta:'Best 6–7 AM', stay:'1 hr'},
  {id:'gomtimata', day:2, h:31.1667, title:'Sunrise at Gomtimata', ll:[20.7084,70.8846], q:'Gomtimata Beach Diu', note:'White sand and nobody else around.', meta:'Sunrise around 7:20', stay:'30 min'},
  {id:'breakfast', day:2, h:32, title:'Breakfast in town', ll:[20.71534,70.98425], q:'breakfast near Dream Vision Guest House Diu', note:'Eat near the guest house. Hungry sooner? Jalaram is in Vanakbara.', stay:'45 min'},
  {id:'checkout', day:2, h:33, title:'Pack and check out', ll:HOME_LL, q:HOME_Q, note:'Ask the desk if bags can stay while you go to the beach.', meta:'Out by 10 AM'},
  {id:'ghoghla', day:2, h:34, title:'Ghoghla Beach', ll:[20.7376,71.0048], q:'Ghoghla Beach Diu', note:'Blue Flag beach across the bridge. One last swim.', meta:'Water sports from 8', stay:'35 min'},
  {id:'return', day:2, h:35, title:'Hand back the keys', ll:HOME_LL, q:HOME_Q, note:'That was Diu. Agree the drop-off spot with your rental before you ride there.', meta:'Scooty due 11 AM'},
];
const EXTRA = {id:'fudam', extra:true, h:15.5, title:'Fudam Bird Sanctuary', ll:[20.7256,70.9557], q:'Fudam Bird Sanctuary Diu', note:'Wetland for local and migratory birds. Slip it in between Gangeshwar and Nagoa.', meta:'If time allows'};
// ll:null = listed by a directory but exact spot unknown, so list only, no pin.
const SPOTS = [
  {k:'food', name:'O’Coqueiro', ll:[20.71587,70.98877], note:'Portuguese, seafood. Lunch pick.', q:"O'Coqueiro Restaurant Diu"},
  {k:'food', name:'Apana Foodland', ll:[20.71868,70.98849], note:'Waterfront. Dinner pick, mixed reviews.'},
  {k:'food', name:'Aarti Pizza', ll:[20.7156,70.98642], note:'Pizza. Old listing, check it is open.'},
  {k:'food', name:'Annapurna', ll:[20.71534,70.98425], note:'Nearest to the guest house. Old listing.'},
  {k:'food', name:'Reshma', ll:[20.71407,70.99172], note:'Indian, near the fort. Old listing.'},
  {k:'food', name:'Jalaram', ll:[20.71662,70.87733], note:'In Vanakbara, for day two.', q:'Jalaram Restaurant Vanakbara Diu'},
  {k:'food', name:'The Cats Eye', ll:null, note:'Indian, seafood. Well rated. Not pinned.', q:'Cats Eye Restaurant Diu'},
  {k:'cash', name:'State Bank of India', ll:[20.71829,70.98539], note:'Bunder Road. SBI ATM listed on this road.', q:'SBI ATM Bunder Road Diu'},
  {k:'cash', name:'Bank of Baroda', ll:[20.71661,70.98541], note:'Mapped with an ATM. Nearest to you.', q:'Bank of Baroda ATM Diu'},
  {k:'cash', name:'ICICI Bank', ll:[20.71883,70.98575], note:'Branch. ATM not confirmed.', q:'ICICI Bank ATM Diu'},
  {k:'cash', name:'HDFC ATM', ll:null, note:'Listed near Sports Complex. Not pinned.', q:'HDFC Bank ATM Diu'},
  {k:'cash', name:'Bank of Baroda, Vanakbara', ll:null, note:'For day two. Not pinned.', q:'Bank of Baroda ATM Vanakbara Diu'},
  {k:'fuel', name:'Reliance', ll:[20.71419,70.96722], note:'Nearest pump, west of town.', q:'Reliance petrol pump Diu'},
  {k:'fuel', name:'Indian Oil', ll:[20.71451,70.94976], note:'On the road to Nagoa.', q:'Indian Oil petrol pump Malala Diu'},
  {k:'fuel', name:'Bharat Petroleum', ll:[20.71453,70.95124], note:'On the road to Nagoa.', q:'Bharat Petroleum Malala Diu'},
];
const PACK = ['Driving licence and photo ID','Cash for autos and small stalls','Power bank','Sunscreen, sunglasses, cap','Two helmets from the rental','Swimwear and dry clothes','Small towel (extra ones are charged)','Water bottle, refill at the guest house','Wi-Fi password from the desk','Tide time for Gangeshwar','Light jacket for the 5:40 ride','Alarm set for 5:15'];
const CONTACTS = [
  ['Scooty and bikes',[['Javed','+91 98247 86271'],['Shailesh Parmar','+91 83471 51515'],['Yakubbhai, bicycles','+91 98259 83959']]],
  ['Autos, taxis, tours',[['Sidikbhai, auto','+91 97231 99566'],['Indian Tours & Travels','+91 98985 69062'],['Indian Tours, second line','+91 99983 60739'],['All About Diu, tours','+91 70432 72830']]],
];
window.DIU = {GEO, LEGS, STOPS, EXTRA};
