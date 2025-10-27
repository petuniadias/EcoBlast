const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
canvas.style.width = "100vw";
canvas.style.height = "100vh";

const planet = new Image();
planet.src = "./assets/images/PLANET.svg";


planet.onload = () => {
  ctx.drawImage(planet,     canvas.width / 2 - planet.width / 2,
    canvas.height / 2 - planet.height / 2);
};