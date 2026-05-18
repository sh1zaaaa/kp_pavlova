const promoCodes = ["MED10-10","HEAL10-10","CLIN10-10","DOC10-10"];

const preloader=document.getElementById("preloader");
const pageProgress=document.getElementById("pageProgress");

const modal=document.getElementById("modal");
const modalText=document.getElementById("modalText");
const modalClose=document.getElementById("modalClose");

const promoBtn=document.getElementById("promoBtn");
const promoText=document.getElementById("promoText");
const promoPreview=document.getElementById("promoPreview");

const form=document.getElementById("appointmentForm");
const formProgress=document.getElementById("formProgress");

const cursor=document.getElementById("cursor");
const cursorDot=document.getElementById("cursorDot");

const canvas=document.getElementById("particles");
const ctx=canvas?canvas.getContext("2d"):null;

const heroVideo=document.getElementById("heroVideo");

const appointmentSection=document.getElementById("contact");
const doctorSelect=document.getElementById("doctor");
const doctorButtons=document.querySelectorAll("[data-doctor]");
const mainAppointmentButton=document.querySelector("[data-scroll-appointment]");

const hoverables=document.querySelectorAll("button,a,input,select,textarea");
const counters=document.querySelectorAll("[data-counter]");
const fields=["name","phone","doctor","date","comment"];

let particles=[];
let statsAnimated=false;

function hidePreloader(){
    preloader?.classList.add("hidden");
    document.body.classList.remove("locked");
}

window.addEventListener("load",()=>setTimeout(hidePreloader,900));
setTimeout(hidePreloader,1800);

function updatePageProgress(){
    const scrollTop=window.scrollY;
    const height=document.documentElement.scrollHeight-window.innerHeight;
    const percent=height>0?(scrollTop/height)*100:0;
    if(pageProgress)pageProgress.style.width=`${percent}%`;
}

window.addEventListener("scroll",updatePageProgress);
updatePageProgress();

function openModal(text="Спасибо! Мы скоро свяжемся с вами."){
    if(!modal)return;
    if(modalText)modalText.textContent=text;
    modal.classList.add("active");
    document.body.classList.add("locked");
}

function closeModal(){
    if(!modal)return;
    modal.classList.remove("active");
    document.body.classList.remove("locked");
}

modalClose?.addEventListener("click",closeModal);
modal?.addEventListener("click",e=>{if(e.target===modal)closeModal();});

function generatePromo(){
    const code=promoCodes[Math.floor(Math.random()*promoCodes.length)];
    if(promoText)promoText.textContent="Нажмите ещё раз для другого кода";
    if(promoPreview)promoPreview.textContent=code;
}

promoBtn?.addEventListener("click",generatePromo);

function scrollToAppointment(selectedDoctor=""){
    appointmentSection?.scrollIntoView({behavior:"smooth"});
    if(selectedDoctor&&doctorSelect){
        doctorSelect.value=selectedDoctor;
        localStorage.setItem("medical_doctor",selectedDoctor);
    }
    updateFormProgress();
}

mainAppointmentButton?.addEventListener("click",()=>scrollToAppointment());
doctorButtons.forEach(btn=>btn.addEventListener("click",()=>scrollToAppointment(btn.dataset.doctor)));

function updateFormProgress(){
    let filled=0;
    fields.forEach(id=>{
        const field=document.getElementById(id);
        if(field&&field.value.trim()!=="")filled++;
    });
    const percent=(filled/fields.length)*100;
    if(formProgress)formProgress.style.width=`${percent}%`;
}

fields.forEach(id=>{
    const field=document.getElementById(id);
    if(!field)return;
    const saved=localStorage.getItem(`medical_${id}`);
    if(saved)field.value=saved;
    field.addEventListener("input",()=>{
        localStorage.setItem(`medical_${id}`,field.value);
        updateFormProgress();
    });
});

updateFormProgress();

form?.addEventListener("submit",e=>{
    e.preventDefault();
    const name=document.getElementById("name")?.value.trim()||"пациент";
    const doctor=document.getElementById("doctor")?.value||"";
    const date=document.getElementById("date")?.value||"";

    fields.forEach(id=>localStorage.removeItem(`medical_${id}`));
    form.reset();
    updateFormProgress();

    const dateFormatted=date
        ?new Date(date).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"})
        :"";

    const msg=`Спасибо, ${name}!\n\nВрач: ${doctor}\nДата: ${dateFormatted}\n\nМы скоро свяжемся с вами для подтверждения.`;
    openModal(msg);
});

window.addEventListener("mousemove",e=>{
    if(!cursor||!cursorDot)return;
    cursor.classList.add("active");
    cursorDot.classList.add("active");
    cursor.style.left=`${e.clientX}px`;
    cursor.style.top=`${e.clientY}px`;
    cursorDot.style.left=`${e.clientX}px`;
    cursorDot.style.top=`${e.clientY}px`;
});

hoverables.forEach(el=>{
    el.addEventListener("mouseenter",()=>cursor?.classList.add("hover"));
    el.addEventListener("mouseleave",()=>cursor?.classList.remove("hover"));
});

function resizeCanvas(){
    if(!canvas)return;
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize",resizeCanvas);

window.addEventListener("mousemove",e=>{
    if(!ctx)return;
    for(let i=0;i<2;i++){
        particles.push({
            x:e.clientX,
            y:e.clientY,
            size:Math.random()*3,
            speedX:Math.random()-0.5,
            speedY:Math.random()-0.5,
            alpha:0.3
        });
    }
});

const statsSection=document.getElementById("stats");
if(statsSection&&counters.length){
    const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
            if(entry.isIntersecting&&!statsAnimated){
                statsAnimated=true;
                animateCounters();
                observer.disconnect();
            }
        });
    },{threshold:0.3});
    observer.observe(statsSection);
}

function animateParticles(){
    if(!ctx||!canvas)return;

    ctx.clearRect(0,0,canvas.width,canvas.height);

    particles=particles.filter(p=>p.alpha>0);

    particles.forEach(p=>{
        p.x+=p.speedX;
        p.y+=p.speedY;
        p.alpha-=0.006;

        ctx.fillStyle=`rgba(86,167,136,${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fill();
    });

    requestAnimationFrame(animateParticles);
}

animateParticles();

document.addEventListener("keydown",e=>{
    const key=e.key.toLowerCase();

    if(key==="p"&&promoBtn)generatePromo();

    if(key==="v"&&heroVideo){
        if(heroVideo.paused)heroVideo.play().catch(()=>{});
        else heroVideo.pause();
    }

    if(e.key==="Escape")closeModal();
});