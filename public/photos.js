// Creation photos, all free to use (CC0 or public domain). Each theme has a morning and an evening photo.
// name, [hues and strength for buttons, morning, night], verse, [photographers], [which part to keep in view]
const PT={beach:['Beach',[194,192,214,85],'Ps 95:5',['Nattu Adnan','Quino Al'],['60% 50%','50% 70%']],
mountain:['Mountain',[212,208,222,70],'Ps 121:1-2',['U.S. National Park Service','Ian Beckley'],['40% 55%','50% 45%']],
forest:['Forest',[134,80,150,55],'Ps 96:12',['Eric Li','Annie Spratt'],['50% 40%','50% 40%']],
falls:['Waterfall',[186,30,190,55],'Ps 42:7',['Jared Erondu','Daria Lisovtsova'],['50% 75%','50% 60%']],
fields:['Green hills',[96,84,60,65],'Ps 65:12-13',['Wikimedia Commons','Matt Hoffman'],['50% 60%','50% 50%']],
heavens:['Heavens',[214,206,226,75],'Ps 19:1',['Pasquale Vitiello','NASA and ESA, Hubble'],['60% 40%','50% 50%']],
lake:['Lake',[206,204,266,70],'Ps 23:2-3',['Peter Thomas','Paul Carmona'],['50% 55%','50% 60%']],
boats:['Fishing boats',[28,36,212,80],'Matt 4:19',['Quangpraha','Quangpraha'],['55% 70%','20% 55%']],
flowers:['Flowers',[262,260,226,75],'Matt 6:28-29',['Wikimedia Commons','Wikimedia Commons'],['75% 40%','60% 50%']],
birds:['Birds',[22,90,24,65],'Matt 6:26',['Merritt Island refuge photo','Atlantios'],['50% 45%','40% 45%']],
desert:['Desert',[20,22,212,80],'Isa 43:19',['Wikimedia Commons','David Emrich'],['50% 60%','50% 60%']]};
const ptUrl=(k,t)=>`ph-${k}-${t}.webp`,ptPos=(k,t)=>PT[k][4][t=='m'?0:1];
// Small pictures for the Themes screen, two to a row in one file
const ptThumb=k=>{const i=Object.keys(PT).indexOf(k),n=Object.keys(PT).length;return`<div class="pth" style="background-position:0 ${(i/(n-1)*100).toFixed(2)}%"></div>`};
