// scripts.js: add active nav, hamburger toggle
(function(){
  function setActiveNav(){
    try{
      var links = document.querySelectorAll('.navigation a');
      var currentPath = location.pathname.replace(/\/+$/,'');
      links.forEach(function(a){
        var href = a.getAttribute('href');
        if(!href) return;
        try{
          var linkUrl = new URL(href, location.origin);
          var linkPath = linkUrl.pathname.replace(/\/+$/,'');
          if(currentPath === linkPath || currentPath.endsWith(linkPath) || (linkPath !== '' && currentPath.indexOf(linkPath) !== -1)){
            a.classList.add('active');
          }
        }catch(e){}
      });
    }catch(e){}
  }
  function setupMenuToggle(){
    var btn = document.querySelector('.menu-toggle');
    var nav = document.querySelector('.navigation');
    if(!btn||!nav) return;
    btn.addEventListener('click', function(){
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('open');
    });
  }
  function setupSlideshow(){
    var slide = document.querySelector('.slide');
    if(!slide) return;
    var images = slide.querySelectorAll('.slide-image');
    if(!images || images.length <= 1) return;
    var dots = document.querySelectorAll('.dot');
    var prevBtn = document.querySelector('.slide-prev');
    var nextBtn = document.querySelector('.slide-next');
    var index = 0;
    var autoPlayInterval;
    
    function showSlide(nextIndex){
      images[index].classList.remove('active');
      dots[index].classList.remove('active');
      index = nextIndex % images.length;
      images[index].classList.add('active');
      if(dots[index]) dots[index].classList.add('active');
    }
    
    function startAutoPlay(){
      autoPlayInterval = window.setInterval(function(){
        showSlide((index + 1) % images.length);
      }, 3500);
    }
    
    if(prevBtn){
      prevBtn.addEventListener('click', function(){
        clearInterval(autoPlayInterval);
        showSlide((index - 1 + images.length) % images.length);
        startAutoPlay();
      });
    }
    
    if(nextBtn){
      nextBtn.addEventListener('click', function(){
        clearInterval(autoPlayInterval);
        showSlide((index + 1) % images.length);
        startAutoPlay();
      });
    }
    
    if(dots.length > 0){
      dots.forEach(function(dot){
        dot.addEventListener('click', function(){
          var targetIndex = parseInt(dot.getAttribute('data-index'));
          clearInterval(autoPlayInterval);
          showSlide(targetIndex);
          startAutoPlay();
        });
      });
    }
    
    startAutoPlay();
  }
  function buildPostTOC(){
    var container = document.getElementById('postcontainer');
    if(!container) return;
    var titles = container.querySelectorAll('.posttitle');
    if(!titles || titles.length === 0) return;
    var dateGroups = {};
    titles.forEach(function(title, idx){
      var text = title.textContent.trim();
      var dateMatch = text.match(/(\d+\/\d+)/);
      var date = dateMatch ? dateMatch[1] : '未分類';
      if(!dateGroups[date]) dateGroups[date] = [];
      var baseId = title.id || ('post-' + (idx+1));
      var id = baseId;
      var i = 1;
      while(document.getElementById(id)){
        id = baseId + '-' + i; i++;
      }
      title.id = id;
      dateGroups[date].push({id: id, text: text});
    });
    var toc = document.createElement('nav');
    toc.className = 'post-toc';
    var dates = Object.keys(dateGroups).sort(function(a,b){
      var aparts = a.split('/').map(Number);
      var bparts = b.split('/').map(Number);
      return (aparts[0]||0) - (bparts[0]||0) || (aparts[1]||0) - (bparts[1]||0);
    });
    dates.forEach(function(date, dateIdx){
      var group = document.createElement('div');
      group.className = 'toc-date-group';
      var dateBtn = document.createElement('button');
      dateBtn.className = 'toc-date-btn';
      dateBtn.textContent = date + ' (' + dateGroups[date].length + ')';
      dateBtn.setAttribute('aria-expanded', 'false');
      var contentId = 'toc-content-' + dateIdx;
      dateBtn.setAttribute('aria-controls', contentId);
      var ul = document.createElement('ul');
      ul.id = contentId;
      ul.className = 'toc-content';
      dateGroups[date].forEach(function(item){
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + item.id;
        a.textContent = item.text.replace(/\s+/g,' ');
        li.appendChild(a);
        ul.appendChild(li);
      });
      dateBtn.addEventListener('click', function(){
        var expanded = dateBtn.getAttribute('aria-expanded') === 'true';
        dateBtn.setAttribute('aria-expanded', String(!expanded));
        ul.classList.toggle('open');
      });
      group.appendChild(dateBtn);
      group.appendChild(ul);
      toc.appendChild(group);
    });
    container.insertAdjacentElement('afterbegin', toc);
  }
  function groupPostsByDate(){
    var container = document.getElementById('postcontainer');
    if(!container) return;
    var titles = container.querySelectorAll('.posttitle');
    if(!titles || titles.length === 0) return;
    titles.forEach(function(title, idx){
      var text = title.textContent.trim();
      var dateMatch = text.match(/(\d+)\/(\d+)/);
      if(!dateMatch) return;
      var month = dateMatch[1].padStart(2, '0');
      var day = dateMatch[2].padStart(2, '0');
      var date = month + '/' + day;
      var section = document.createElement('div');
      section.className = 'post-date-section';
      section.id = 'date-' + month + '-' + day;
      var dateHeader = document.createElement('div');
      dateHeader.className = 'post-date-header';
      dateHeader.textContent = date;
      section.appendChild(dateHeader);

      var nodesToMove = [title];
      var next = title.nextElementSibling;
      while(next && !next.classList.contains('posttitle')){
        nodesToMove.push(next);
        next = next.nextElementSibling;
      }

      title.parentNode.insertBefore(section, title);
      nodesToMove.forEach(function(node, nodeIdx){
        section.appendChild(node);
      });
    });
  }
  function buildLocationTOC(){
    var container = document.getElementById('postcontainer');
    if(!container) return;
    var locationCards = container.querySelectorAll('.location-card');
    if(!locationCards || locationCards.length === 0) return;
    var locations = [];
    locationCards.forEach(function(card, idx){
      var table = card.querySelector('table');
      if(table){
        var firstTr = table.querySelector('tr');
        if(firstTr){
          var td = firstTr.querySelector('td');
          if(td){
            var placeName = td.textContent.trim();
            var id = 'location-' + idx;
            card.id = id;
            locations.push({name: placeName, id: id});
          }
        }
      }
    });
    if(locations.length === 0) return;
    var toc = document.createElement('nav');
    toc.className = 'location-toc';
    var btn = document.createElement('button');
    btn.className = 'toc-button';
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '撮影地一覧を表示 (' + locations.length + ')';
    toc.appendChild(btn);
    var content = document.createElement('div');
    content.className = 'toc-content';
    var ul = document.createElement('ul');
    locations.forEach(function(loc){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + loc.id;
      a.textContent = loc.name;
      li.appendChild(a);
      ul.appendChild(li);
    });
    content.appendChild(ul);
    toc.appendChild(content);
    container.insertBefore(toc, locationCards[0]);
    btn.addEventListener('click', function(){
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', !isOpen);
      content.classList.toggle('open');
    });
  }
  function setupImageLightbox(){
    var postImages = document.querySelectorAll('.postimg img');
    if(postImages.length === 0) return;
    var lightboxHTML = '<div class="lightbox"><div class="lightbox-content"><button class="lightbox-close" aria-label="閉じる">✕</button><img class="lightbox-img" src="" alt=""></div></div>';
    document.body.insertAdjacentHTML('beforeend', lightboxHTML);
    var lightbox = document.querySelector('.lightbox');
    var lightboxImg = document.querySelector('.lightbox-img');
    var lightboxClose = document.querySelector('.lightbox-close');
    postImages.forEach(function(img){
      img.addEventListener('click', function(e){
        e.preventDefault();
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });
    lightboxClose.addEventListener('click', function(){
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    });
    lightbox.addEventListener('click', function(e){
      if(e.target === lightbox){
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && lightbox.classList.contains('active')){
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
  document.addEventListener('DOMContentLoaded', function(){
    setActiveNav();
    setupMenuToggle();
    setupSlideshow();
    buildPostTOC();
    groupPostsByDate();
    buildLocationTOC();
    updateLocationLinks();
    scrollToFragment();
    setupPageTopLink();
    setupImageLightbox();
  });
  function setupPageTopLink(){
    var pageTopLink = document.querySelector('a[href="#top"]');
    if(pageTopLink){
      pageTopLink.addEventListener('click', function(e){
        e.preventDefault();
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: 'smooth'
        });
      });
    }
  }
  function scrollToFragment(){
    if(window.location.hash){
      var targetId = window.location.hash.substring(1);
      var target = document.getElementById(targetId);
      if(target){
        setTimeout(function(){
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }
  function updateLocationLinks(){
    if(!window.location.pathname.includes('list.html')) return;
    var links = document.querySelectorAll('.location-card a[href^="post/"]');
    links.forEach(function(link){
      var href = link.getAttribute('href');
      if(href.includes('#')) return;
      var text = link.textContent.trim();
      var dateMatch = text.match(/(\d+)\/(\d+)/);
      if(dateMatch){
        var month = dateMatch[1].padStart(2, '0');
        var day = dateMatch[2].padStart(2, '0');
        link.setAttribute('href', href + '#date-' + month + '-' + day);
      }
    });
  }
})();
