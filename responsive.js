(function(){
    "use strict";
  
    /* ---------- LOADING SCREEN ---------- */
    window.addEventListener('load', function(){
      var loader = document.getElementById('loading-screen');
      setTimeout(function(){ loader.classList.add('hide'); }, 350);
    });
  
    /* ---------- CUSTOM CURSOR ---------- */
    var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if(!isTouch){
      var dot = document.getElementById('cursor-dot');
      var ring = document.getElementById('cursor-ring');
      var mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
  
      window.addEventListener('mousemove', function(e){
        mouseX = e.clientX; mouseY = e.clientY;
        dot.style.transform = 'translate('+mouseX+'px,'+mouseY+'px) translate(-50%,-50%)';
      });
  
      function animateRing(){
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        ring.style.transform = 'translate('+ringX+'px,'+ringY+'px) translate(-50%,-50%)';
        requestAnimationFrame(animateRing);
      }
      animateRing();
  
      var hoverTargets = 'a, button, .project-card, .contact-card, input, textarea';
      document.addEventListener('mouseover', function(e){
        if(e.target.closest(hoverTargets)) ring.classList.add('hover');
      });
      document.addEventListener('mouseout', function(e){
        if(e.target.closest(hoverTargets)) ring.classList.remove('hover');
      });
    }
  
    /* ---------- PARTICLE NETWORK CANVAS ---------- */
    var canvas = document.getElementById('particle-canvas');
    var ctx = canvas.getContext('2d');
    var particles = [];
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var w, h, particleCount;
  
    function sizeCanvas(){
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      particleCount = w < 600 ? 32 : (w < 1024 ? 55 : 85);
      buildParticles();
    }
  
    function buildParticles(){
      particles = [];
      for(var i=0;i<particleCount;i++){
        particles.push({
          x: Math.random()*w,
          y: Math.random()*h,
          vx: (Math.random()-0.5)*0.35,
          vy: (Math.random()-0.5)*0.35,
          r: Math.random()*1.6+0.6
        });
      }
    }
  
    function drawParticles(){
      ctx.clearRect(0,0,w,h);
      for(var i=0;i<particles.length;i++){
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > w) p.vx *= -1;
        if(p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle = 'rgba(25,217,255,0.55)';
        ctx.fill();
      }
      var maxDist = w < 600 ? 90 : 130;
      for(var a=0;a<particles.length;a++){
        for(var b=a+1;b<particles.length;b++){
          var dx = particles[a].x - particles[b].x;
          var dy = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx*dx+dy*dy);
          if(dist < maxDist){
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = 'rgba(91,124,255,'+(1-dist/maxDist)*0.25+')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      if(!reduceMotion) requestAnimationFrame(drawParticles);
    }
  
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);
    drawParticles();
  
    /* ---------- MOBILE MENU ---------- */
    var hamburger = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobile-menu');
  
    hamburger.addEventListener('click', function(){
      var open = mobileMenu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  
    document.querySelectorAll('.mobile-menu a').forEach(function(link){
      link.addEventListener('click', function(){
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded','false');
      });
    });
  
    /* ---------- ACTIVE NAV HIGHLIGHT ON SCROLL ---------- */
    var sections = document.querySelectorAll('main section[id]');
    var navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a:not(.hire-btn)');
  
    function onScrollNav(){
      var scrollPos = window.scrollY + 140;
      var currentId = '';
      sections.forEach(function(sec){
        if(scrollPos >= sec.offsetTop) currentId = sec.getAttribute('id');
      });
      navLinks.forEach(function(link){
        link.classList.toggle('active', link.getAttribute('href') === '#'+currentId);
      });
    }
    window.addEventListener('scroll', onScrollNav, {passive:true});
    onScrollNav();
  
    /* ---------- SCROLL REVEAL ---------- */
    var revealEls = document.querySelectorAll('[data-reveal]');
    if('IntersectionObserver' in window){
      var revealObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      }, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
      revealEls.forEach(function(el){ revealObserver.observe(el); });
    } else {
      revealEls.forEach(function(el){ el.classList.add('revealed'); });
    }
  
    /* ---------- SKILL BARS ---------- */
    var skillsGrid = document.getElementById('skills-grid');
    if(skillsGrid && 'IntersectionObserver' in window){
      var skillObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.querySelectorAll('.skill-fill').forEach(function(fill){
              fill.style.width = fill.getAttribute('data-percent') + '%';
            });
            skillObserver.unobserve(entry.target);
          }
        });
      }, {threshold:0.35});
      document.querySelectorAll('.skill-card').forEach(function(card){
        skillObserver.observe(card);
      });
    } else {
      document.querySelectorAll('.skill-fill').forEach(function(fill){
        fill.style.width = fill.getAttribute('data-percent') + '%';
      });
    }
  
    /* ---------- INFINITE MARQUEE (seamless loop) ---------- */
    var track = document.getElementById('marquee-track');
    if(track){
      track.innerHTML += track.innerHTML;
    }
  
  })();
  