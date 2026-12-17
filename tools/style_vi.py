"""Apply the Vietnamese homepage's shared layout to the translated detail pages."""
from copy import deepcopy
from html import escape
from pathlib import Path
from bs4 import BeautifulSoup

VI = Path(__file__).resolve().parents[1] / 'vi'
STYLE_VERSION = 'detail2'
SCRIPT_VERSION = 'detail1'
# The cover is decorative. Project-specific photos come from the existing case gallery.
COVERS = {
    'about':'workshop', 'contact':'water', 'qualifications':'assembly',
    'products':'workshop', 'product_busway':'control', 'product_control':'control',
    'product_electrical_cabinet':'control', 'product_desalination':'filter',
    'product_fiberglass':'workshop', 'product_gate':'../assets/gate-steel-installation.jpg',
    'product_pump_station':'site', 'product_rainwater':'water', 'product_septic_tank':'workshop',
    'product_wastewater':'module', 'product_water_supply':'filter',
    'service_waterworks':'water', 'service_wastewater':'bio', 'service_membranes':'filter',
    'service_purification':'filter', 'smart_water':'monitor', 'solutions':'water',
    'case_food':'food', 'case_municipal':'urban', 'cases_civil':'site',
}
# Use a second view from the same project instead of repeating the overview image.
GALLERY = {
    'solution_industrial':1, 'solution_livestock':2, 'solution_lecong':0,
    'solution_municipal':1, 'solution_hospital':1, 'solution_macau':1, 'solution_rural':1,
}
TITLES = {
    'products':'Danh mục thiết bị', 'about':'Về Guwei', 'contact':'Liên hệ Guwei',
    'solutions':'Giải pháp xử lý nước', 'qualifications':'Bằng sáng chế và sản xuất',
    'product_wastewater':'Thiết bị xử lý nước thải', 'product_rainwater':'Thu gom nước mưa',
    'product_electrical_cabinet':'Tủ phân phối và điều khiển hạ thế',
    'service_membranes':'Công nghệ màng và khử mặn',
    'service_waterworks':'Thiết bị nhà máy nước',
    'solution_industrial':'Xử lý nước thải dệt nhuộm',
    'solution_lecong':'Nhà máy xử lý nước thải Lecong',
    'solution_livestock':'Xử lý nước thải chế biến thực phẩm',
    'solution_macau':'Xử lý nước thải tại Ma Cao',
    'solution_building':'Hệ thống nước cho tòa nhà',
    'solution_drainage':'Thoát nước và trạm bơm',
    'solution_municipal':'Xử lý nước thải đô thị',
    'solution_rural':'Xử lý nước thải sinh hoạt nông thôn',
    'case_food':'Nước thải chế biến thực phẩm',
    'case_municipal':'Nước thải đô thị · Giai đoạn III',
}
LEADS = {
    'about':'Từ nghiên cứu đến sản xuất tại Quảng Châu, Guwei phát triển thiết bị xử lý nước chú trọng hiệu quả vận hành và tiết kiệm năng lượng.',
    'contact':'Trao đổi với đội ngũ Guwei về yêu cầu kỹ thuật, lựa chọn thiết bị và báo giá cho dự án của bạn.',
    'products':'Tìm thiết bị theo nhu cầu xử lý nước, cấp thoát nước và điều khiển hệ thống.',
    'solutions':'Chọn lĩnh vực để xem quy trình xử lý, thiết bị và công trình tham khảo.',
    'service_waterworks':'Hệ thống thanh dẫn điện và thiết bị cấp nước cho khu vực đô thị và nông thôn.',
    'cases_civil':'Khám phá các công trình cấp thoát nước và tái sử dụng nước mưa.',
    'solution_lecong':'Thuận Đức, Phật Sơn · Khu vực Long Giang–Lecong',
    'solution_industrial':'Trạm Mingyang, Thuận Đức, Phật Sơn · Keo tụ từ tính + AO + MBR',
    'solution_livestock':'Trung tâm chế biến thực phẩm sinh thái vùng Vịnh Lớn · Lắp đặt cơ điện và xử lý nước thải',
}
NAV = {
    'home':('Trang chủ','index.html'), 'about':('Về Guwei','about.html'),
    'services':('Giải pháp','solutions.html'), 'solutions':('Dự án','index.html#solutions'),
    'products':('Thiết bị','products.html'), 'contact':('Liên hệ','contact.html'),
}

def parse(text):
    return BeautifulSoup(text, 'html.parser')

def group(name):
    if name in ('about','qualifications'): return 'about'
    if name.startswith('product'): return 'products'
    if name.startswith(('case','solution_')): return 'solutions'
    return 'contact' if name=='contact' else 'services'

def text(el):
    return el.get_text(' ',strip=True) if el else ''

def cover(s, name, section):
    hero = s.select_one('.hero,.service-hero,.gate-hero,.sv_hero,.lc-hero,.ab-hero,.ct-hero')
    title = TITLES.get(name,text(hero.h1))
    lead = text(hero.select_one('h1 + p,.service-hero-description'))
    if s.select_one('.lc-hero'):
        lead = ' · '.join(text(el) for el in s.select('.lc-hero h1,.lc-subtitle'))
    lead = LEADS.get(name,lead)
    img = COVERS.get(name)
    if name in GALLERY:
        img = s.select('.lc-gallery img')[GALLERY[name]]['src']
    elif not img:
        img = s.select_one('.lc-overview img')['src']
    elif '/' not in img:
        img = f'home/{img}.webp'
    section_name, url = NAV[section]
    crumbs = '<a href="index.html">Trang chủ</a>'
    if url != name + '.html':
        crumbs += f' <span>/</span> <a href="{url}">{section_name}</a>'
    else:
        crumbs += f' <span>/</span> {section_name}'
    action = {'products':'Xem thiết bị','solutions':'Xem dự án','services':'Xem giải pháp',
              'about':'Tìm hiểu thêm','contact':'Thông tin liên hệ'}[section]
    if name=='solutions': action='Xem các lĩnh vực'
    if name=='qualifications': action='Xem chứng nhận'
    buttons = f'<a class="vn-btn" href="#main">{action} <svg><use href="#arrow"></use></svg></a>'
    buttons += f'<button class="vn-btn vn-light" data-inquiry="{escape(title)}">Liên hệ tư vấn</button>'
    if name=='product_wastewater':
        link = hero.select_one('a[href*="checklist"]')['href']
        buttons = f'<a class="vn-btn" href="#selection">Chọn thiết bị</a><a class="vn-btn vn-light" href="{link}" download>Tải phiếu thông tin ↓</a>'
    banner = parse(f"""
    <div class="vn-cover vn-ui">
      <img class="vn-image" src="{img}" alt="" fetchpriority="high"/>
      <div class="vn-width vn-caption">
        <div class="vn-trail">{crumbs}</div>
        <h1>{escape(title)}</h1>
        <p>{escape(lead)}</p>
        <div class="vn-actions">{buttons}</div>
      </div>
    </div>""").div
    if name=='solution_building':
        banner.img['class'].append('vn-padded')
    aside = hero.select_one('.sample_hero_aside')
    if aside:
        s.select_one('#selection').append(aside.extract())
    for el in s.select('main .hero,main .service-hero,main .gate-hero,main .sv_hero,main .lc-hero,main .ab-hero,main .ct-hero'):
        el.decompose()
    return banner

def style(source, home):
    name = source.stem
    s = parse(source.read_text(encoding='utf8'))
    if s.select_one('.vn-cover'): return
    section = group(name)
    shell = deepcopy(home)
    header = shell.header
    header['class'] = ['vn-header','vn-ui']
    # The legacy detail scripts handle the mobile toggle and project lightboxes.
    classic = s.select_one('header.site-header')
    if classic: header['class'].append('site-header')
    menu = header.select_one('.burger')
    menu['class'].append('menu-toggle' if classic else 'menu_toggle')
    if classic: menu.insert(0,parse('<b hidden></b>').b)
    if name=='cases_civil':
        # concept.js already binds this menu.
        s.select_one('script[src*="services.js"]').decompose()
    for link in header.select('a[href^="#"]'):
        key = link['href'][1:]
        link['href'] = NAV[key][1]
        link.attrs.pop('aria-current',None)
        if key==section: link['aria-current']='page'
    header.select_one('[data-edition-return]')['href']='../'+source.name
    for node in shell.select('.symbols symbol'):
        if node['id'] not in ('phone','mail','arrow','diagonal'): node.decompose()
    strip = shell.select_one('.contact-strip')
    strip['class'].append('vn-ui')
    old_header, old_footer = s.header, s.footer
    for node in (shell.select_one('.symbols'),strip,header,cover(s,name,section)):
        old_header.insert_before(node)
    old_header.decompose()
    s.body['class'] = s.body.get('class',[])+['vn-detail']
    s.body['id']='vn-top'
    s.main['id']='main'
    s.main['tabindex']='-1'
    # One full-width contact band. Preserve the IDs of the old preview forms.
    invite = shell.select_one('#contact')
    invite['class']=['vn-invite','vn-ui']
    del invite['id']
    for old in s.select('.inquiry:has(.lead_form),.lc-contact,section:has(> .ab-contact)'):
        if old.get('id'):
            invite['id']=old['id']
        if old.parent.get('class')==['sv_form']:
            old.parent.replace_with(s.new_tag('span',id='inquiry'))
        else:
            old.decompose()
    if name=='contact':
        shell.select_one('.zalo')['class'].append('vn-contact-zalo')
    if name=='product_gate':
        details=s.select_one('.contact-section')
        details['class']=['vn-gate-contact','container']
        details.select_one('h2').string='Thông tin liên hệ'
    s.main.insert_after(invite)
    for label in s.select('.lc-kicker'):
        heading=label.find_next_sibling('h2')
        if heading and text(label).casefold()==text(heading).casefold():
            label['class'].append('vn-rule')
            label.clear()
    foot = shell.footer
    foot['class']=['vn-foot','vn-ui']
    foot.select_one('a[href="#home"]')['href']='#'
    shell.select_one('dialog#inquiry')['id']='vn-consult'
    for item in [foot,shell.select_one('.zalo'),*shell.select('dialog')]:
        if item.name=='dialog': item['class']=['vn-dialog','vn-ui']
        old_footer.insert_before(item)
    old_footer.decompose()
    s.head.append(s.new_tag('link',rel='stylesheet',href='home/inside.css?v='+STYLE_VERSION))
    s.body.append(s.new_tag('script',src='home/main.js?v='+SCRIPT_VERSION))
    source.write_text(str(s),encoding='utf8')

def build():
    home = parse((VI/'index.html').read_text(encoding='utf8'))
    for source in sorted(VI.glob('*.html')):
        if source.stem not in ('index','cases'): style(source,home)

if __name__=='__main__':
    build()
