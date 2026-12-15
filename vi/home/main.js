(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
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
  function markSection() {
    const marker = window.innerHeight * .35;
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

  const heading = $('h1');
  const lead = $('.lead');
  const cta = $('.hero a.btn');
  const slides = [
    ['water', heading.firstChild.data, $('em',heading).textContent, lead.textContent, cta.hash, $('span',cta).textContent],
    ['textile','Nước thải dệt nhuộm','và bài toán diện tích','Tại Phật Sơn, bể lắp ghép tận dụng chiều cao để bố trí các công đoạn xử lý trong khuôn viên nhà máy.', 'solution_industrial.html','Xem công trình'],
    ['workshop','Từ bản vẽ đến','thiết bị thực tế','Cùng Guwei lựa chọn vật liệu, cấu hình thiết bị và kết nối với hệ thống hiện có của nhà máy.', '#partners','Xem cách hợp tác']
  ];
  let slide = 0;
  function changeSlide(step) {
    slide = (slide + step + slides.length) % slides.length;
    const [image,title,accent,text,url,action] = slides[slide];
    $('.hero source').srcset = 'home/' + image + '-sm.webp';
    $('.cover').src = 'home/' + image + '.webp';
    heading.firstChild.data = title;
    $('em',heading).textContent = accent;
    lead.textContent = text;
    cta.href = url;
    $('span',cta).textContent = action;
    $('#current').textContent = '0' + (slide+1);
    $('.progress i').style.width = ((slide+1)/slides.length*100) + '%';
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

  const inquiry = $('#inquiry');
  const form = $('form',inquiry);
  const status = $('[role=status]',form);
  const fallback = $('textarea[readonly]',form);
  document.querySelectorAll('dialog').forEach(dialog => {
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
