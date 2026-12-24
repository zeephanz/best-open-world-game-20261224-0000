// People, promises and prices: the twelve-chapter charting quest, five factions,
// talking townsfolk, shops and the crafting bench.
export const FACTIONS = ['Cartographers', 'Skyward Crown', 'Dune Runners', 'Bellwardens', 'Ember Pact'];
// type: talk | reach | collect | defeat | gather | craft | beacon | boss
export const QUESTS = [
  { title:'Chart the Ninth Horizon', step:'Speak with Guildmaster Sera in Port Aurelia', type:'talk', target:'sera', reward:{gold:40,xp:60}, faction:'Cartographers' },
  { title:'First Ink', step:'Light the beacon on Brindle Meadows', type:'beacon', target:'brindle', reward:{gold:50,xp:80}, faction:'Cartographers' },
  { title:'Honey & Headwinds', step:'Gather 3 sky-herbs for the windmill farms', type:'gather', target:'herb', count:3, reward:{gold:60,xp:90}, faction:'Cartographers' },
  { title:'The Green Wall', step:'Reach Pinewatch watchtower', type:'reach', target:'pinewatch', reward:{gold:70,xp:110}, faction:'Skyward Crown' },
  { title:'Imps in the Rigging', step:'Defeat 4 sky imps troubling the bridges', type:'defeat', target:'imp', count:4, reward:{gold:90,xp:140}, faction:'Skyward Crown' },
  { title:'A Market Above Weather', step:'Buy or sell anything at Driftmarket', type:'trade', target:'any', reward:{gold:60,xp:120}, faction:'Dune Runners' },
  { title:'The Crown Requests', step:'Present your chart at Galeheart Castle', type:'reach', target:'galeheart', reward:{gold:120,xp:180}, faction:'Skyward Crown' },
  { title:'Bells of Frostveil', step:'Light the Frostveil bell-beacon', type:'beacon', target:'frostveil', reward:{gold:130,xp:200}, faction:'Bellwardens' },
  { title:'What the Crystals Sing', step:'Collect 5 horizon shards', type:'collect', target:'shard', count:5, reward:{gold:150,xp:240}, faction:'Cartographers' },
  { title:'Forge of the Fallen', step:'Craft a storm tonic at any bench (I)', type:'craft', target:'tonic', reward:{gold:160,xp:260}, faction:'Ember Pact' },
  { title:'Nine Isles Charted', step:'Discover 9 of the 12 sky isles', type:'discover', target:'isles', count:9, reward:{gold:220,xp:340}, faction:'Cartographers' },
  { title:'The Storm Warden', step:'Defeat the Storm Warden on the Storm Crown', type:'boss', target:'warden', reward:{gold:500,xp:800}, faction:'Skyward Crown' },
];
export const NPCS = [
  { id:'sera', name:'Guildmaster Sera', role:'Cartographers\' Guild', island:'aurelia', dx:-60, dy:60, color:'#7b4ba8', hat:'#ffd166',
    lines:['The continent broke into twelve pieces, cartographer. Nobody has charted all twelve since the Breaking.','Your glider, your airship, your ink. Bring me a map with no blank sky left on it.','Follow the gold route on your atlas (M). It never lies — it merely omits.'] },
  { id:'tam', name:'Old Tam', role:'Airshipwright', island:'aurelia', dx:210, dy:150, color:'#b85c38', hat:'#5a3a22',
    lines:['She\'s the Dawn Ledger. Press E at her dock to board, E again over land to step off.','Wind pushes a glider sideways, mind. Storms push everything sideways.','Sky imps nest under bridges. Give them a reason to nest elsewhere.'] },
  { id:'wren', name:'Wren', role:'Honey farmer', island:'brindle', dx:40, dy:90, color:'#e8a13a', hat:'#fff3c4',
    lines:['Bees here navigate by landmarks, same as you. They just never need the atlas.','Sky-herbs grow where the wind rests. Pick three and the farms will remember it.','The windmill turns even on still days. We stopped asking why.'] },
  { id:'captain', name:'Captain Ivo', role:'Pinewatch Guard', island:'pinewatch', dx:-30, dy:110, color:'#3d6b4f', hat:'#c8d8c8',
    lines:['From the watchtower you can see four isles at once. On a clear day, five and a rumor.','Sentinels patrol the old stones. They wake when you step too close.','The Crown pays for charts now. Strange times, good times.'] },
  { id:'zizi', name:'Zizi of the Dunes', role:'Dune Runner', island:'sunspill', dx:60, dy:80, color:'#d97b2f', hat:'#f2cf8b',
    lines:['Our desert fell upward and landed in the sky. We decided to be proud of it.','Ore sleeps in the dunes. So do scorpions. Dig politely.','Race you to Emberfall? No? Sensible. The wind cheats.'] },
  { id:'moss', name:'Mother Moss', role:'Mirefolk elder', island:'mirelight', dx:-50, dy:70, color:'#4f7a52', hat:'#a8d88a',
    lines:['Fireflies keep the old road lit. Follow them when the fog forgets you.','The shrine hums before a storm. Everything here hums before something.','Take herbs, leave thanks. The hollow keeps accounts.'] },
  { id:'queen', name:'Queen Alisande', role:'Skyward Crown', island:'galeheart', dx:0, dy:150, color:'#8a2f4b', hat:'#ffd700',
    lines:['A crown is just a map everyone agrees to believe in. Finish yours.','The Storm Warden was our weather-keeper once. Now it keeps the storm.','Chart nine isles and my bellwardens will open the Crown road for you.'] },
  { id:'bell', name:'Brother Anselm', role:'Bellwarden', island:'frostveil', dx:70, dy:90, color:'#5a7a9a', hat:'#eaf6ff',
    lines:['Our bells froze mid-ring a century ago. On quiet nights they finish the note.','Light the beacon and the frost will know your name kindly.','Rime hounds hunt by sound. Walk soft, strike once.'] },
  { id:'forge', name:'Karg the Smith', role:'Ember Pact', island:'emberfall', dx:-70, dy:100, color:'#8a3a2a', hat:'#3a3a3a',
    lines:['The forge burned the ninth horizon into the sky. We keep the coals as an apology.','Storm tonic: herb, crystal, courage. Bench is yours, press I.','The Warden\'s core is a heart of bottled weather. Bring it down gently.'] },
  { id:'broker', name:'Pell the Broker', role:'Driftmarket', island:'driftmarket', dx:30, dy:80, color:'#2f7a8a', hat:'#ffd166',
    lines:['Everything falls here eventually: cargo, kings, Tuesdays. I price them all.','Buy low on the ground, sell high in the sky. That is the whole philosophy.','Shards? Cartographers pay silly money for horizon shards. Silly, I tell you.'] },
  { id:'choir', name:'Sister Lumen', role:'Crystal Choir', island:'choir', dx:0, dy:110, color:'#7a68c8', hat:'#b8f2ff',
    lines:['Stand still and the crystals harmonize with your heartbeat. Slightly flat, today.','Five shards make a chord. Twelve isles make a song.','The Warden hears the choir even now. It is why the storm never quite lands.'] },
  { id:'first', name:'The First Cartographer', role:'A very old ghost', island:'firstchart', dx:0, dy:90, color:'#c8c8d8', hat:'#8a8aa8', ghost:true,
    lines:['I drew the first map with a burnt stick. You have an atlas, a glider and opinions. Use all three.','Blank sky is not empty. It is merely unintroduced.','When your map is done, sign it small. The world is the signature.'] },
];
export const SHOP_ITEMS = [
  { id:'potion', name:'Skyberry Potion', icon:'🧪', price:35, desc:'Restore 60 HP (key 1)' },
  { id:'tonic', name:'Storm Tonic', icon:'⚡', price:70, desc:'Restore stamina + speed (key 2)' },
  { id:'arrow', name:'Gale Arrows ×5', icon:'🏹', price:25, desc:'Ammunition for Q gale-shot' },
  { id:'charm', name:'Cartographer Charm', icon:'🧭', price:180, desc:'+25% XP, permanently' },
  { id:'plating', name:'Airship Plating', icon:'🛡️', price:150, desc:'+20 max HP, permanently' },
];
export const RECIPES = [
  { id:'potion', name:'Skyberry Potion', icon:'🧪', needs:{herb:2}, desc:'Restore 60 HP' },
  { id:'tonic', name:'Storm Tonic', icon:'⚡', needs:{herb:1, crystal:1}, desc:'Stamina + speed burst' },
  { id:'arrow', name:'Gale Arrows ×5', icon:'🏹', needs:{wood:2, ore:1}, desc:'+5 arrows', gives:5 },
  { id:'feast', name:'Skyfarer Feast', icon:'🍲', needs:{herb:2, wood:1}, desc:'Full HP + stamina' },
];
export const ITEM_NAMES = { herb:'Sky-herb', wood:'Driftwood', ore:'Sun Ore', crystal:'Choir Crystal', potion:'Skyberry Potion', tonic:'Storm Tonic', arrow:'Gale Arrow', feast:'Skyfarer Feast', shard:'Horizon Shard' };
export const ITEM_ICONS = { herb:'🌿', wood:'🪵', ore:'🪨', crystal:'💎', potion:'🧪', tonic:'⚡', arrow:'🏹', feast:'🍲', shard:'✦' };
