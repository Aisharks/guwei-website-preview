(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const detailPage = document.body.classList.contains('vn-detail');
  if (detailPage) {
    const header = $('.vn-header');
    const menu = $('.burger');
    function setHeader() {
      header.classList.toggle('solid', window.scrollY > 34);
    }
    // Some existing project links use IDs from the mobile layout.
    const equivalents = {
      case:'project-overview', process:'project-process', equipment:'project-gallery',
      evidence:'project-gallery', equipment_options:'project-products',
      related_products:'project-products', contact:'project_form'
    };
    function alignProjectLink() {
      const key = location.hash.slice(1);
      const target = document.getElementById(key);
      if (!target || target.getClientRects().length || !$('.case-desktop')) return;
      const replacement = document.getElementById(equivalents[key]) ||
        Object.keys(equivalents).map(id => equivalents[id] === key && document.getElementById(id)).find(Boolean);
      if (replacement) replacement.scrollIntoView({behavior:'instant'});
    }
    window.addEventListener('load', alignProjectLink);
    window.addEventListener('hashchange', alignProjectLink);
    setHeader();
    window.addEventListener('scroll', setHeader, {passive:true});
    document.addEventListener('click', event => {
      if (!header.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') menu.click();
    });
  } else {
    initHome();
  }

  function initHome() {
    const nav = $('#navigation');
    const menu = $('.burger');
    function toggleMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    }
    menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) toggleMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        toggleMenu(false);
        menu.focus();
      }
    });

    // Match the section anchors shared with the Chinese edition.
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const destinations = links.map(link => $(link.hash));
    const back = $('[data-edition-return]');
    const header = $('header');
    function markSection() {
      header.classList.toggle('solid', window.scrollY > 34);
      const marker = Math.min(window.innerHeight * .35, 300);
      let index = destinations.findLastIndex(el => el.getBoundingClientRect().top <= marker);
      if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3) index = links.length - 1;
      links.forEach((link,i) => {
        if (index === i) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      back.href = '../index.html' + (destinations.some(el => '#' + el.id === location.hash) ? location.hash : '');
    }
    window.addEventListener('scroll', markSection, {passive:true});
    window.addEventListener('hashchange', markSection);
    markSection();

    const cover = $('.cover');
    const caption = $('.plate-head strong');
    const detail = $('.plate-foot a');
    const slides = [
      ['plant-line', caption.textContent, cover.alt],
      ['water', 'Nhà máy xử lý nước', 'Toàn cảnh nhà máy với các bể lắng tròn', '#process', 'Khám phá quy trình'],
      ['textile', 'Nước thải dệt nhuộm', 'Cụm bể tại nhà máy dệt nhuộm ở Phật Sơn', 'solution_industrial.html', 'Xem công trình'],
      ['workshop', 'Sản xuất tại Guwei', 'Sản xuất bồn composite trong xưởng', 'about.html', 'Tìm hiểu về Guwei']
    ];
    let slide = 0;
    function changeSlide(step) {
      slide = (slide + step + slides.length) % slides.length;
      const [image,title,description,url,action] = slides[slide];
      cover.classList.toggle('diagram', slide === 0);
      cover.src = 'home/' + image + (slide ? '-sm' : '') + '.webp';
      cover.alt = description;
      caption.textContent = title;
      $('#current').textContent = '0' + (slide+1);
      $('.flow-labels').hidden = slide !== 0;
      detail.hidden = slide === 0;
      if (url) {
        detail.href = url;
        detail.textContent = action + ' ↗';
      }
    }
    $('.prev').onclick = () => changeSlide(-1);
    $('.next').onclick = () => changeSlide(1);

    function selector(group, update) {
      const buttons = [...document.querySelectorAll(group + ' button')];
      buttons.forEach((button,index) => {
        button.onclick = () => {
          buttons.forEach(el => el.setAttribute('aria-pressed', String(el === button)));
          update(index,button);
        };
      });
    }
    const sector = $('#sector');
    const checklist = {
      industrial: $('.finder p').textContent,
      livestock: 'Loại vật nuôi, sản lượng mỗi ngày, lượng nước rửa, dầu mỡ và cách thu gom chất thải rắn.',
      lecong: 'Dân số phục vụ, lưu lượng trung bình và cao điểm, chất lượng nước đầu vào và yêu cầu xả thải.',
      hospital: 'Quy mô giường bệnh, nguồn nước thải, lưu lượng theo ngày, phương án khử trùng và nơi tiếp nhận nước sau xử lý.',
      rural: 'Số hộ, khoảng cách giữa các điểm thu gom, lưu lượng theo mùa và điều kiện vận hành tại chỗ.'
    };
    function updateSector() {
      $('.finder p').textContent = checklist[sector.value];
      $('.finder a').href = 'solution_' + sector.value + '.html';
    }
    sector.onchange = updateSector;
    window.addEventListener('pageshow', updateSector);
    const stages = [
      ['urban',$('.stage img').alt,$('.stage h3').textContent,$('.stage p').textContent],
      ['bio','Bể sục khí','Xử lý bằng UCT cải tiến','Các vùng kỵ khí, thiếu khí và hiếu khí phối hợp để xử lý chất hữu cơ, nitơ và phốt pho trong nước thải.'],
      ['settle','Bể lắng thứ cấp','Tách bùn khỏi nước','Sau quá trình xử lý sinh học, bùn lắng xuống đáy bể. Nước trong tràn qua máng thu và được đưa tới công đoạn lọc.'],
      ['monitor','Màn hình giám sát các công đoạn tại nhà máy','Lọc cát và khử trùng','Hệ thống lọc cát liên tục giúp giảm chất rắn lơ lửng và phốt pho. Nước đi qua bể khử trùng tiếp xúc trước khi xả. Ảnh chụp hệ thống giám sát tại nhà máy.']
    ];
    selector('.steps', index => {
      const [image,alt,title,body] = stages[index];
      $('.stage img').src = 'home/' + image + '.webp';
      $('.stage img').alt = alt;
      $('.stage small').textContent = '0' + (index+1) + ' / 04';
      $('.stage h3').textContent = title;
      $('.stage p').textContent = body;
    });
    const delivery = ['assembly','transport','site'];
    selector('.delivery', (index,button) => {
      $('.delivery img').src = 'home/' + delivery[index] + '.webp';
      $('.delivery img').alt = $('b',button).textContent;
    });
  }

  const inquiry = $(detailPage ? '#vn-consult' : '#inquiry');
  const form = $('form',inquiry);
  const status = $('[role=status]',form);
  const fallback = $('textarea[readonly]',form);
  document.querySelectorAll('dialog:not(.lightbox)').forEach(dialog => {
    $('.close',dialog).onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const {left,right,top,bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    };
  });
  document.querySelectorAll('[data-zalo]').forEach(button => {
    button.onclick = () => $('#chat').showModal();
  });
  const subject = $('#inquiry-title');
  function clearStatus() {
    status.textContent = '';
    fallback.hidden = true;
  }
  form.oninput = clearStatus;
  document.querySelectorAll('[data-inquiry]').forEach(button => {
    button.onclick = () => {
      clearStatus();
      subject.textContent = button.dataset.inquiry;
      inquiry.showModal();
    };
  });
  function message() {
    const data = new FormData(form);
    const capacity = data.get('capacity').trim();
    return [
      'Xin chào Guwei, tôi muốn trao đổi về ' + subject.textContent.toLowerCase() + '.',
      'Địa điểm: ' + (data.get('location').trim() || 'Chưa xác định'),
      'Công suất: ' + (capacity ? capacity + ' m³/ngày' : 'Chưa xác định'),
      data.get('message').trim()
    ].join('\n');
  }
  form.onsubmit = event => {
    event.preventDefault();
    location.href = 'mailto:guweivn@gmail.com?subject=' + encodeURIComponent(subject.textContent) + '&body=' + encodeURIComponent(message());
    status.textContent = 'Nếu email không mở, hãy sao chép nội dung và gửi đến địa chỉ bên dưới.';
  };
  $('#copy').onclick = async () => {
    const text = message();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Đã sao chép. Hãy dán vào Zalo hoặc email để gửi.';
    } catch {
      fallback.value = text;
      fallback.hidden = false;
      fallback.select();
      status.textContent = 'Sao chép nội dung dưới đây để gửi qua Zalo hoặc email.';
    }
  };
})();
