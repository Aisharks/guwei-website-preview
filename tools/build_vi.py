"""Build the review-only Vietnamese edition from public English pages.

Translations are a machine-assisted draft with reviewed UI/terminology overrides.
No runtime translation service, CMS, credentials or production data is required.
"""
from pathlib import Path
from bs4 import BeautifulSoup, Comment, Doctype
import json,re
ROOT=Path(__file__).resolve().parents[1]
PUBLIC='https://aisharks.github.io/guwei-website-preview/'
ATTRS=['alt','title','aria-label','placeholder','data-caption']
translations=json.loads((ROOT/'tools/vi-translations.json').read_text(encoding='utf-8'))
overrides={
 'Home':'Trang chủ','Service Areas':'Lĩnh vực hoạt động','SERVICE AREAS':'LĨNH VỰC HOẠT ĐỘNG',
 'Projects':'Dự án','Products':'Sản phẩm','On Site':'Hình ảnh công trình','ON SITE':'HÌNH ẢNH CÔNG TRÌNH',
 'About Guwei':'Về Guwei','ABOUT GUWEI':'VỀ GUWEI','About Us':'Giới thiệu','Contact':'Liên hệ',
 'Credentials':'Chứng nhận','Guwei Environmental':'Guwei Environmental','GUWEI ENVIRONMENTAL':'GUWEI ENVIRONMENTAL',
 'ENVIRONMENTAL':'ENVIRONMENTAL','Menu':'Menu','Open menu':'Mở menu','Close menu':'Đóng menu',
 'One Partner.':'Một đối tác.','Complete Water Solutions.':'Giải pháp toàn diện về nước.',
 'Integrated Water Solutions | Guwei Environmental':'Giải pháp toàn diện về nước | Guwei',
 'Project Consulting':'Tư vấn dự án','Research & Design':'Nghiên cứu & thiết kế','Manufacturing':'Sản xuất',
 'Installation':'Lắp đặt','Commissioning & Operation':'Chạy thử & vận hành','Maintenance':'Bảo trì',
 'Explore Our Projects':'Khám phá dự án','Discuss Your Project':'Trao đổi về dự án',
 'Built to Deliver · Engineered for Your Site':'Thiết bị và giải pháp phù hợp với từng công trình',
 'Explore Below':'Khám phá thêm','Water Treatment Equipment & Engineering Support':'Thiết bị xử lý nước & hỗ trợ kỹ thuật',
 'Compact Busway':'Hệ thống thanh dẫn điện','Compact Busbar Trunking':'Hệ thống thanh dẫn điện',
 'Busbar Trunking':'Thanh dẫn điện','Compact busway in the workshop':'Thanh dẫn điện tại xưởng sản xuất',
 'View Compact Busway':'Xem hệ thống thanh dẫn điện','Compact Busway | Guwei Environmental':'Thanh dẫn điện | Guwei',
 'Sluice Gates':'Cửa van','Steel Plane Sliding Gate':'Cửa van phẳng bằng thép',
 'Copper-seated Cast Iron Round Gate':'Van cửa tròn bằng gang, gioăng đồng',
 'Copper-seated cast iron round gate':'Van cửa tròn bằng gang, gioăng đồng',
 'Vessels, packaged equipment and electrical controls':'Bồn bể, thiết bị tích hợp và hệ thống điều khiển điện',
 'Fabricated vessels and products for engineering applications.':'Chế tạo bồn bể và sản phẩm phục vụ các công trình kỹ thuật.',
 'Founded in 2015, Guwei Environmental operates from its manufacturing base in Zengcheng, Guangzhou, with expertise in vessel fabrication, biological treatment processes and electrical automation.':'Thành lập năm 2015, Guwei Environmental có cơ sở sản xuất tại Zengcheng, Quảng Châu, chuyên về chế tạo bồn bể, công nghệ xử lý sinh học và tự động hóa điện.',
 'Stage 2: Coagulation':'Giai đoạn 2: Keo tụ','Stage 3: Flocculation':'Giai đoạn 3: Tạo bông',
 'Coagulation & flocculation':'Keo tụ & tạo bông','Contact Disinfection Tank':'Bể khử trùng tiếp xúc',
 'Treatment Capacity':'Công suất xử lý','TREATMENT PROCESS':'QUY TRÌNH XỬ LÝ',
 'Treatment Process Overview':'Tổng quan quy trình xử lý','Tank Configuration':'Cấu hình bồn chứa',
 'Design Flow & Head':'Lưu lượng & cột áp thiết kế','Site Conditions':'Điều kiện công trình',
 'Site Photography':'Hình ảnh công trình','Site Implementation':'Thi công tại công trình',
 'Site & Installation Conditions':'Điều kiện công trình & lắp đặt','Site & Loading':'Mặt bằng & tải trọng',
 'Site photographs; scroll horizontally':'Hình ảnh công trình; cuộn theo chiều ngang',
 '04 / How Will It Fit the Site?':'04 / Bố trí phù hợp với công trình như thế nào?',
 'Dispatch':'Xuất xưởng','Base Fixing':'Cố định đế','Support Fixings':'Liên kết giá đỡ',
 'Discharge Destination & Treatment Targets':'Nơi tiếp nhận nước thải & mục tiêu xử lý',
 'Discharge to Jiushachong':'Xả vào kênh Jiushachong','Cartridge Filtration':'Lọc lõi',
 'Primary Clarification':'Lắng sơ cấp','Secondary Clarification':'Lắng thứ cấp',
 'Effluent Requirements':'Yêu cầu nước đầu ra','EFFLUENT REQUIREMENTS':'YÊU CẦU NƯỚC ĐẦU RA',
 'Contact Details':'Thông tin liên hệ','Project Enquiries':'Tư vấn dự án',
 'Discover Guwei':'Tìm hiểu về Guwei','From Manufacturing':'Từ sản xuất','to the Project Site.':'đến công trình.',
 'Not a single drop produced.':'Không tạo ra giọt nước nào.',
 'Every drop carefully filtered.':'Chăm chút từng giọt nước được lọc.',
 "Let's Begin":"Hãy bắt đầu",'with Your Project.':'từ dự án của bạn.',
 'Online enquiries are not available yet. Please call us.':'Biểu mẫu trực tuyến chưa mở. Vui lòng liên hệ qua điện thoại.',
 '待确认':'Cần xác nhận','Skip to content':'Chuyển đến nội dung chính',
 'Back to top':'Về đầu trang','Image preview':'Xem ảnh','Close image preview':'Đóng ảnh',
 'Previous':'Trước','Next':'Sau','Close ×':'Đóng ×',
 'Guangzhou Guwei Environmental Technology Development Co., Ltd.':'Công ty TNHH Phát triển Công nghệ Môi trường Guwei Quảng Châu',
 '76 Fuzhong Road, Sanjing Village, Fuhe, Zhongxin Town, Zengcheng District, Guangzhou, China':'Số 76 đường Fuzhong, thôn Sanjing, Fuhe, thị trấn Zhongxin, quận Zengcheng, Quảng Châu, Trung Quốc',
}
translations.update(overrides)
missing=set()
def tr(text):
    key=text.strip()
    if not key:return text
    value=translations.get(key)
    if value is None:
        if re.search('[a-zA-Z\u4e00-\u9fff]',key):missing.add(key)
        return text
    # Correct recurrent context errors: treatment and construction site, not medicine or a website.
    for a,b in [('điều trị','xử lý'),('Điều trị','Xử lý'),('ĐIỀU TRỊ','XỬ LÝ'),('đông máu','keo tụ'),('Đông máu','Keo tụ'),('xe tăng','bồn chứa'),('待确认','Cần xác nhận')]:value=value.replace(a,b)
    if re.search(r'\bsite\b',key,re.I) and not re.search(r'website|GitHub|hosting|privacy|\bthis site\b',key,re.I):
        value=value.replace('trang web','công trình').replace('Trang web','Công trình')
    if re.search(r'busway|busbar',key,re.I):
        value=value.replace('đường xe buýt nhỏ gọn','hệ thống thanh dẫn điện').replace('Đường xe buýt nhỏ gọn','Hệ thống thanh dẫn điện').replace('Xe buýt nhỏ gọn','Thanh dẫn điện').replace('xe buýt','thanh dẫn điện')
    # Keep standard identifiers, measurements and company/product codes unchanged.
    if re.fullmatch(r'(?:GB|DB|HJ|GW)[A-Z0-9 /._—–＋+²³-]+',key) or key in ['A²/O','AO＋MBR']:value=key
    return text[:len(text)-len(text.lstrip())]+value+text[len(text.rstrip()):]

def add_resources(soup,prefix):
    for el in soup.select('[data-vietnam-resource],.edition-entry,.edition-dialog,.edition-nav'):el.decompose()
    link=soup.new_tag('link',rel='stylesheet',href=prefix+'vietnam.css?v=2');link['data-vietnam-resource']='';soup.head.append(link)
    script=soup.new_tag('script',src=prefix+'vietnam.js?v=2',defer='');script['data-vietnam-resource']='';soup.head.append(script)

def add_entry(soup,slug,lang):
    nav=soup.select_one('#navigation')
    if not nav:return # Compatibility redirect page, no navigation surface.
    a=soup.new_tag('a',href=('vi/' if lang=='zh' else '../vi/')+slug,attrs={'class':'edition-nav','data-vietnam-entry':'','aria-haspopup':'dialog'})
    a.append('越南专区 ' if lang=='zh' else 'Vietnam Edition ')
    arrow=soup.new_tag('span',attrs={'aria-hidden':'true'});arrow.string='↗';a.append(arrow)
    contacts=[el for el in nav.select('a[href]') if el.get_text(strip=True) in ['联系我们','联系固威','Contact']]
    if contacts:contacts[-1].insert_after(a)
    else:nav.append(a)

files=sorted((ROOT/'en').glob('*.html'))
(ROOT/'vi').mkdir(exist_ok=True)
for source in files:
    soup=BeautifulSoup(source.read_text(encoding='utf-8'),'html.parser')
    for el in soup.select('[data-vietnam-resource],.edition-entry,.edition-dialog,.edition-nav'):el.decompose()
    for node in list(soup.find_all(string=True)):
        if not isinstance(node,(Comment,Doctype)) and node.parent.name not in ['script','style']:node.replace_with(tr(str(node)))
    for el in soup.find_all(True):
        for attr in ATTRS:
            if el.get(attr):el[attr]=tr(el[attr])
        if el.name=='meta' and el.get('name')=='description':el['content']=tr(el.get('content',''))
    soup.html['lang']='vi';soup.body['data-language']='vi'
    for script in soup.select('script[type="application/ld+json"]'):
        # Preview is noindex; avoid carrying untranslated structured copy into this draft.
        script.decompose()
    for link in soup.select('link[rel="canonical"]'):link['href']=PUBLIC+'vi/'+source.name
    for link in soup.select('link[hreflang="vi"]'):link.decompose()
    soup.head.append(soup.new_tag('link',rel='alternate',hreflang='vi',href=PUBLIC+'vi/'+source.name))
    for script in soup.select('script[src]'):
        if 'bilingual.js' in script['src']:script.decompose()
    for style in soup.select('style'):
        if style.string:style.string=style.string.replace('[lang="en"]','[lang="vi"]')
    switch=soup.select_one('.language-switch')
    if switch:
        new=BeautifulSoup(f'<details class="edition-language"><summary aria-label="Chọn ngôn ngữ">Tiếng Việt <span aria-hidden="true">⌄</span></summary><div><span lang="vi">Phiên bản tiếng Việt</span><a data-edition-return href="../{source.name}" lang="zh-CN">简体中文</a><a data-edition-return href="../en/{source.name}" lang="en">English</a></div></details>','html.parser')
        switch.replace_with(new)
    brand=soup.select_one('header .brand small')
    if brand:brand.string='ENVIRONMENTAL · VIỆT NAM'
    nav=soup.select_one('#navigation')
    if nav:
        for a in nav.select('a[href*="#qualifications"]'):a['href']='qualifications.html'
    add_resources(soup,'../')
    if nav:
        back=soup.new_tag('a',href='../'+source.name,lang='zh-CN',attrs={'class':'edition-nav','data-edition-return':'','title':'Quay lại bản tiếng Trung'})
        back.append('返回中文 ')
        arrow=soup.new_tag('span',attrs={'aria-hidden':'true'});arrow.string='↗';back.append(arrow)
        contacts=[el for el in nav.select('a[href]') if el.get_text(strip=True)=='Liên hệ']
        if contacts:contacts[-1].insert_after(back)
        else:nav.append(back)
    for a in soup.select('a[href^="downloads/"]'):a['href']='../vi-downloads/'+a['href'].split('/')[-1]
    # The preview's public contact number is shared; keep the country code for overseas visitors.
    for tag in soup.select('script[src*="site_config.js"]'):tag['src']='../vi-config.js'
    (ROOT/'vi'/source.name).write_text(str(soup),encoding='utf-8')

for lang,folder in [('zh',ROOT),('en',ROOT/'en')]:
    for source in sorted(folder.glob('*.html')):
        soup=BeautifulSoup(source.read_text(encoding='utf-8'),'html.parser')
        add_resources(soup,'' if lang=='zh' else '../');add_entry(soup,source.name,lang)
        for link in soup.select('link[hreflang="vi"]'):link.decompose()
        soup.head.append(soup.new_tag('link',rel='alternate',hreflang='vi',href=PUBLIC+'vi/'+source.name))
        source.write_text(str(soup),encoding='utf-8')

(ROOT/'vi-config.js').write_text('window.SITE_CONFIG = {phone:"+86 18026396076",formEndpoint:"",privacyReady:false,preview:true};\n',encoding='utf-8')
# Reuse the existing Latin-script sizing rules before Vietnamese refinements.
css=(ROOT/'bilingual.css').read_text(encoding='utf-8').replace('[lang=en]','[lang=vi]')
(ROOT/'vi-typography.css').write_text(css,encoding='utf-8')
print(json.dumps({'vietnamese_pages':len(files),'unmapped':sorted(missing)},ensure_ascii=False))
