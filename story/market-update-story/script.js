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

async function downloadImage() {

    if (!dataLoaded) {
        alert("Wait... market data loading");
        return;
    }

    const card = document.querySelector(".card");
    const button = document.querySelector(".download-btn");

    /* HIDE BUTTON */

    button.style.visibility = "hidden";

    await new Promise(resolve =>
        setTimeout(resolve, 500)
    );

    await document.fonts.ready;

    /* CAPTURE CARD */

    const canvas = await html2canvas(card, {
        scale: 4,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        scrollX: 0,
        scrollY: 0,
        logging: false
    });

    /* SHOW BUTTON */

    button.style.visibility = "visible";

    /* =========================
       STORY 1080x1920
    ========================= */

    const storyCanvas = document.createElement("canvas");

    storyCanvas.width = 1080;
    storyCanvas.height = 1920;

    const sctx = storyCanvas.getContext("2d");

    /* FILL ENTIRE SCREEN */

    const scale = Math.max(
        1080 / canvas.width,
        1920 / canvas.height
    );

    const drawWidth = canvas.width * scale;
    const drawHeight = canvas.height * scale;

    const drawX = (1080 - drawWidth) / 2;
    const drawY = (1920 - drawHeight) / 2;

    sctx.drawImage(
        canvas,
        drawX,
        drawY,
        drawWidth,
        drawHeight
    );

    /* DOWNLOAD */

    const storyLink = document.createElement("a");

    storyLink.download = "pandamoney-story.png";
    storyLink.href = storyCanvas.toDataURL("image/png");

    document.body.appendChild(storyLink);
    storyLink.click();
    document.body.removeChild(storyLink);
}

/* START */

window.onload = () => {
    loadRates();
};