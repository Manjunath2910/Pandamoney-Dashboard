const apiKey = "e861da91-0e07-4364-8f77-403c7db89dd8";

let dataLoaded = false;


/* FETCH RATE */

async function getRate(date = null){

let url =
"https://api.wise.com/v1/rates?source=EUR&target=INR";

if(date){
url += `&time=${date}T00:00:00`;
}

const response = await fetch(url,{
headers:{
Authorization:`Bearer ${apiKey}`,
"Content-Type":"application/json"
}
});

if(!response.ok){
throw new Error("API Error");
}

const data = await response.json();

return data[0].rate;

}



/* LOAD RATES */

async function loadRates(){

try{

let history = [];


for(let i=15;i>=0;i--){

const d = new Date();
d.setDate(d.getDate()-i);

const date =
d.toISOString().split("T")[0];

const rate =
await getRate(date);

history.push({date,rate});


}

/* TODAY + YESTERDAY */

const yesterdayRate = history[14].rate;
const todayRate = history[15].rate;

document.getElementById("today").textContent =
`₹${todayRate.toFixed(2)}`;

document.getElementById("yesterday").textContent =
`₹${yesterdayRate.toFixed(2)}`;


/* STATUS */

if(todayRate > yesterdayRate){

document.getElementById("status").innerHTML =
`
<div class="status-icon">↑</div>
EUR HAS <span class="strengthened">STRENGTHENED</span> VS INR
`;

}
else if(todayRate < yesterdayRate){

document.getElementById("status").innerHTML =
`
<div class="status-icon">↓</div>
EUR HAS <span class="weakened">WEAKENED</span> VS INR
`;

}
else{

document.getElementById("status").innerHTML =
`
<div class="status-icon">•</div>
EUR RATE UNCHANGED
`;

}
dataLoaded = true;

}
catch(error){

document.getElementById("status").innerHTML =
`
<div class="status-icon">!</div>
FAILED TO LOAD DATA
`;

console.log(error);

}

}



/* DOWNLOAD BOTH IMAGES */

async function downloadImage(){

if(!dataLoaded){
alert("Wait... market data loading");
return;
}

const card =
document.querySelector(".card");

const button =
document.querySelector(".download-btn");

/* HIDE BUTTON */

button.style.visibility = "hidden";

await new Promise(resolve =>
setTimeout(resolve,500)
);

await document.fonts.ready;

/* CAPTURE CARD */

const rect =
card.getBoundingClientRect();

const canvas =
await html2canvas(card,{

scale:4,

useCORS:true,
allowTaint:true,

backgroundColor:null,

scrollX:0,
scrollY:0,

width:rect.width,
height:rect.height,

windowWidth:rect.width,
windowHeight:rect.height,

x:0,
y:0,

logging:false

});

/* SHOW BUTTON */

button.style.visibility = "visible";


/* =========================
   POST 1080x1080 ONLY
========================= */

const postCanvas =
document.createElement("canvas");

postCanvas.width = 1080;
postCanvas.height = 1080;

const pctx =
postCanvas.getContext("2d");

pctx.clearRect(0,0,1080,1080);

const postScale =
Math.min(
1080 / canvas.width,
1080 / canvas.height
);

const postWidth =
canvas.width * postScale;

const postHeight =
canvas.height * postScale;

const postX =
(1080 - postWidth)/2;

const postY =
(1080 - postHeight)/2;

pctx.drawImage(
canvas,
postX,
postY,
postWidth,
postHeight
);

/* DOWNLOAD POST */

const postLink =
document.createElement("a");

postLink.download =
"pandamoney-post.png";

postLink.href =
postCanvas.toDataURL("image/png");

document.body.appendChild(postLink);

postLink.click();

document.body.removeChild(postLink);

}

/* START */

window.onload = () => {
loadRates();
};