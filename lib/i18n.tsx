'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';

export const LI = ['ru', 'en', 'es', 'zh', 'hi', 'fr', 'de'] as const;
export type Lang = (typeof LI)[number];

export const LN: Record<Lang, string> = {
  ru: 'Русский',
  en: 'English',
  es: 'Español',
  zh: '简体中文',
  hi: 'हिन्दी',
  fr: 'Français',
  de: 'Deutsch',
};

export const LC: Record<Lang, string> = {
  ru: 'ru-RU',
  en: 'en-GB',
  es: 'es-ES',
  zh: 'zh-CN',
  hi: 'hi-IN',
  fr: 'fr-FR',
  de: 'de-DE',
};

/* Flag icons, ported from the original HTML prototype */
function Flag({ children, vb }: { children: React.ReactNode; vb?: string }) {
  return (
    <svg className="fl" viewBox={vb ?? '0 0 24 16'} width="22" height="15" aria-hidden="true" style={{ borderRadius: 3, boxShadow: '0 0 0 1px rgba(128,128,128,.4)', flex: 'none' }}>
      {children}
    </svg>
  );
}

export const FLG: Record<Lang, React.ReactNode> = {
  ru: (
    <Flag>
      <rect width="24" height="16" fill="#fff" />
      <rect y="5.3" width="24" height="5.4" fill="#1C57A5" />
      <rect y="10.7" width="24" height="5.3" fill="#D52B1E" />
    </Flag>
  ),
  en: (
    <Flag>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.2" />
      <path d="M12 0V16M0 8H24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
    </Flag>
  ),
  es: (
    <Flag>
      <rect width="24" height="16" fill="#AA151B" />
      <rect y="4" width="24" height="8" fill="#F1BF00" />
    </Flag>
  ),
  zh: (
    <Flag>
      <rect width="24" height="16" fill="#DE2910" />
      <polygon points="5,2 5.9,4.1 8.2,4.2 6.4,5.7 7,8 5,6.7 3,8 3.6,5.7 1.8,4.2 4.1,4.1" fill="#FFDE00" />
    </Flag>
  ),
  hi: (
    <Flag>
      <rect width="24" height="16" fill="#fff" />
      <rect width="24" height="5.3" fill="#FF9933" />
      <rect y="10.7" width="24" height="5.3" fill="#138808" />
      <circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" strokeWidth=".7" />
    </Flag>
  ),
  fr: (
    <Flag>
      <rect width="24" height="16" fill="#fff" />
      <rect width="8" height="16" fill="#0055A4" />
      <rect x="16" width="8" height="16" fill="#EF4135" />
    </Flag>
  ),
  de: (
    <Flag>
      <rect width="24" height="16" fill="#FFCE00" />
      <rect width="24" height="5.3" fill="#000" />
      <rect y="5.3" width="24" height="5.4" fill="#DD0000" />
    </Flag>
  ),
};

/* Translation dictionary: [ru, en, es, zh, hi, fr, de] */
const DICT: Record<string, string[]> = {
  // Navigation
  nav_dashboard: ['Панель', 'Dashboard', 'Panel', '控制面板', 'डैशबोर्ड', 'Tableau de bord', 'Dashboard'],
  nav_radar: ['Market Radar', 'Market Radar', 'Market Radar', 'Market Radar', 'Market Radar', 'Market Radar', 'Market Radar'],
  nav_geo: ['Георадар бизнеса', 'Business GeoRadar', 'GeoRadar de negocios', '商业地理雷达', 'बिज़नेस जियोरडार', 'GéoRadar business', 'Business-GeoRadar'],
  nav_directory: ['Каталог компаний', 'Business Directory', 'Directorio de empresas', '企业名录', 'कंपनी निर्देशिका', 'Annuaire des entreprises', 'Unternehmensverzeichnis'],
  nav_library: ['Библиотека', 'Research Library', 'Biblioteca', '研究资料库', 'अनुसंधान पुस्तकालय', 'Bibliothèque', 'Bibliothek'],
  nav_sources: ['Источники данных', 'Data sources', 'Fuentes de datos', '数据来源', 'डेटा स्रोत', 'Sources de données', 'Datenquellen'],
  nav_import: ['Импорт из источников', 'Source import', 'Importar de fuentes', '数据导入', 'स्रोत आयात', 'Import de sources', 'Quellen-Import'],
  nav_procurement: ['Радар закупок', 'Procurement Radar', 'Radar de compras', '采购雷达', 'प्रोक्योरमेंट रडार', 'Radar des achats', 'Beschaffungsradar'],
  nav_partnership: ['Поиск партнёров', 'Partnership Radar', 'Radar de socios', '合作伙伴雷达', 'पार्टनरशिप रडार', 'Radar des partenaires', 'Partner-Radar'],
  nav_counterparty: ['Проверка контрагентов', 'Counterparty Radar', 'Radar de contrapartes', '交易对手雷达', 'काउंटरपार्टी रडार', 'Radar des contreparties', 'Geschäftspartner-Radar'],
  nav_risk: ['Аналитика рисков', 'Risk Intelligence', 'Inteligencia de riesgos', '风险分析', 'जोखिम विश्लेषण', 'Intelligence des risques', 'Risikoanalyse'],
  nav_how: ['Как это работает', 'How it works', 'Cómo funciona', '工作原理', 'यह कैसे काम करता है', 'Comment ça marche', 'So funktioniert es'],
  nav_about: ['О компании', 'About', 'Acerca de', '关于我们', 'हमारे बारे में', 'À propos', 'Über uns'],
  nav_contact: ['Контакты', 'Contact', 'Contacto', '联系我们', 'संपर्क', 'Contact', 'Kontakt'],
  nav_more: ['Ещё', 'More', 'Más', '更多', 'और', 'Plus', 'Mehr'],
  nav_signin: ['Войти', 'Sign in', 'Iniciar sesión', '登录', 'साइन इन', 'Se connecter', 'Anmelden'],
  nav_account: ['Кабинет', 'Account', 'Cuenta', '账户', 'खाता', 'Compte', 'Konto'],
  nav_admin: ['Админ-панель', 'Admin panel', 'Panel de administración', '管理面板', 'एडमिन पैनल', 'Panneau d’administration', 'Admin-Bereich'],
  nav_theme: ['Переключить тему', 'Toggle theme', 'Cambiar tema', '切换主题', 'थीम बदलें', 'Changer de thème', 'Design wechseln'],
  nav_menu: ['Меню', 'Menu', 'Menú', '菜单', 'मेनू', 'Menu', 'Menü'],
  nav_language: ['Язык', 'Language', 'Idioma', '语言', 'भाषा', 'Langue', 'Sprache'],
  footer_privacy: ['Политика конфиденциальности', 'Privacy Policy', 'Política de privacidad', '隐私政策', 'गोपनीयता नीति', 'Politique de confidentialité', 'Datenschutzerklärung'],
  footer_terms: ['Условия использования', 'Terms of Use', 'Términos de uso', '使用条款', 'उपयोग की शर्तें', 'Conditions d’utilisation', 'Nutzungsbedingungen'],

  // GeoRadar
  geo_search: ['Поиск по названию или адресу', 'Search by name or address', 'Buscar por nombre o dirección', '按名称或地址搜索', 'नाम या पते से खोजें', 'Rechercher par nom ou adresse', 'Nach Name oder Adresse suchen'],
  geo_map: ['Карта', 'Map', 'Mapa', '地图', 'मानचित्र', 'Carte', 'Karte'],
  geo_list: ['Список', 'List', 'Lista', '列表', 'सूची', 'Liste', 'Liste'],
  geo_filters: ['Фильтры', 'Filters', 'Filtros', '筛选', 'फ़िल्टर', 'Filtres', 'Filter'],
  geo_layers: ['Слои и категории', 'Layers and categories', 'Capas y categorías', '图层与类别', 'परतें और श्रेणियाँ', 'Couches et catégories', 'Ebenen und Kategorien'],
  geo_show_demo: ['Показывать DEMO-объекты', 'Show DEMO objects', 'Mostrar objetos DEMO', '显示 DEMO 对象', 'DEMO ऑब्जेक्ट दिखाएँ', 'Afficher les objets DEMO', 'DEMO-Objekte anzeigen'],
  geo_basemap_hint: ['Подложка карты (нужен интернет)', 'Map background (needs internet)', 'Mapa base (requiere internet)', '地图底图（需要联网）', 'मानचित्र पृष्ठभूमि (इंटरनेट चाहिए)', 'Fond de carte (internet requis)', 'Kartenhintergrund (Internet nötig)'],
  geo_none: ['Без подложки', 'No background', 'Sin mapa base', '无底图', 'पृष्ठभूमि नहीं', 'Sans fond de carte', 'Ohne Hintergrund'],
  geo_add: ['+ Объект', '+ Object', '+ Objeto', '+ 对象', '+ ऑब्जेक्ट', '+ Objet', '+ Objekt'],
  geo_import: ['Импорт CSV / GeoJSON', 'Import CSV / GeoJSON', 'Importar CSV / GeoJSON', '导入 CSV / GeoJSON', 'CSV / GeoJSON आयात', 'Importer CSV / GeoJSON', 'CSV / GeoJSON importieren'],
  geo_export_gj: ['Экспорт GeoJSON', 'Export GeoJSON', 'Exportar GeoJSON', '导出 GeoJSON', 'GeoJSON निर्यात', 'Exporter GeoJSON', 'GeoJSON exportieren'],
  geo_export_csv: ['Экспорт CSV', 'Export CSV', 'Exportar CSV', '导出 CSV', 'CSV निर्यात', 'Exporter CSV', 'CSV exportieren'],
  geo_objects: ['Объектов', 'Objects', 'Objetos', '对象', 'ऑब्जेक्ट', 'Objets', 'Objekte'],
  geo_loading: ['загрузка…', 'loading…', 'cargando…', '加载中…', 'लोड हो रहा है…', 'chargement…', 'Laden…'],
  geo_no_objects: ['Нет объектов', 'No objects', 'Sin objetos', '没有对象', 'कोई ऑब्जेक्ट नहीं', 'Aucun objet', 'Keine Objekte'],
  geo_first100: ['Показаны первые 100. Уточните поиск.', 'Showing first 100. Refine your search.', 'Se muestran los primeros 100. Refine la búsqueda.', '仅显示前 100 条，请缩小搜索范围。', 'पहले 100 दिखाए गए। खोज सीमित करें।', 'Les 100 premiers sont affichés. Affinez la recherche.', 'Erste 100 angezeigt. Suche eingrenzen.'],
  geo_zoom_in: ['Приблизить', 'Zoom in', 'Acercar', '放大', 'ज़ूम इन', 'Zoomer', 'Vergrößern'],
  geo_zoom_out: ['Отдалить', 'Zoom out', 'Alejar', '缩小', 'ज़ूम आउट', 'Dézoomer', 'Verkleinern'],
  geo_home: ['Вернуться к Калининграду', 'Back to Kaliningrad', 'Volver a Kaliningrado', '返回加里宁格勒', 'कालिनिनग्राद पर वापस', 'Retour à Kaliningrad', 'Zurück nach Kaliningrad'],
  geo_edit: ['Изменить', 'Edit', 'Editar', '编辑', 'संपादित करें', 'Modifier', 'Bearbeiten'],
  geo_delete: ['Удалить', 'Delete', 'Eliminar', '删除', 'हटाएँ', 'Supprimer', 'Löschen'],
  geo_new: ['Новый объект', 'New object', 'Nuevo objeto', '新建对象', 'नया ऑब्जेक्ट', 'Nouvel objet', 'Neues Objekt'],
  geo_edit_obj: ['Изменить объект', 'Edit object', 'Editar objeto', '编辑对象', 'ऑब्जेक्ट संपादित करें', 'Modifier l’objet', 'Objekt bearbeiten'],
  geo_name: ['Название *', 'Name *', 'Nombre *', '名称 *', 'नाम *', 'Nom *', 'Name *'],
  geo_category: ['Категория', 'Category', 'Categoría', '类别', 'श्रेणी', 'Catégorie', 'Kategorie'],
  geo_status: ['Статус проверки', 'Verification status', 'Estado de verificación', '核查状态', 'सत्यापन स्थिति', 'Statut de vérification', 'Prüfstatus'],
  geo_address: ['Адрес', 'Address', 'Dirección', '地址', 'पता', 'Adresse', 'Adresse'],
  geo_lat: ['Широта *', 'Latitude *', 'Latitud *', '纬度 *', 'अक्षांश *', 'Latitude *', 'Breitengrad *'],
  geo_lon: ['Долгота *', 'Longitude *', 'Longitud *', '经度 *', 'देशांतर *', 'Longitude *', 'Längengrad *'],
  geo_pick: ['Выбрать точку на карте', 'Pick a point on the map', 'Elegir un punto del mapa', '在地图上选择点', 'नक्शे पर बिंदु चुनें', 'Choisir un point sur la carte', 'Punkt auf der Karte wählen'],
  geo_desc: ['Описание', 'Description', 'Descripción', '描述', 'विवरण', 'Description', 'Beschreibung'],
  geo_site: ['Сайт или контакт', 'Website or contact', 'Sitio web o contacto', '网站或联系方式', 'वेबसाइट या संपर्क', 'Site ou contact', 'Website oder Kontakt'],
  geo_source: ['Источник данных', 'Data source', 'Fuente de datos', '数据来源', 'डेटा स्रोत', 'Source de données', 'Datenquelle'],
  geo_checked: ['Дата проверки', 'Date checked', 'Fecha de comprobación', '核查日期', 'जाँच तिथि', 'Date de vérification', 'Prüfdatum'],
  geo_save: ['Сохранить', 'Save', 'Guardar', '保存', 'सहेजें', 'Enregistrer', 'Speichern'],
  geo_cancel: ['Отмена', 'Cancel', 'Cancelar', '取消', 'रद्द करें', 'Annuler', 'Abbrechen'],
  geo_close: ['Закрыть', 'Close', 'Cerrar', '关闭', 'बंद करें', 'Fermer', 'Schließen'],
  geo_no_addr: ['адрес не указан', 'address not specified', 'dirección no indicada', '未填写地址', 'पता निर्दिष्ट नहीं', 'adresse non indiquée', 'Adresse nicht angegeben'],
  geo_coords: ['Координаты', 'Coordinates', 'Coordenadas', '坐标', 'निर्देशांक', 'Coordonnées', 'Koordinaten'],
  geo_website: ['Сайт', 'Website', 'Sitio web', '网站', 'वेबसाइट', 'Site web', 'Website'],
  geo_src_label: ['Источник', 'Source', 'Fuente', '来源', 'स्रोत', 'Source', 'Quelle'],
  geo_verified_on: ['Проверено', 'Checked', 'Verificado', '核查日期', 'जाँचा गया', 'Vérifié', 'Geprüft'],
  geo_tile_url: ['Своя подложка (URL с {z}/{x}/{y})', 'Custom basemap (URL with {z}/{x}/{y})', 'Mapa base propio (URL con {z}/{x}/{y})', '自定义底图（含 {z}/{x}/{y} 的 URL）', 'कस्टम मानचित्र ({z}/{x}/{y} URL)', 'Fond de carte personnalisé (URL avec {z}/{x}/{y})', 'Eigene Karte (URL mit {z}/{x}/{y})'],
  geo_tile_url_hint: ['Адрес и ключ сохраняются только в этом браузере. Используйте ключ, ограниченный вашим доменом.', 'The URL and key are stored only in this browser. Use a key restricted to your domain.', 'La URL y la clave se guardan solo en este navegador. Use una clave restringida a su dominio.', '网址和密钥仅保存在此浏览器中。请使用限定您域名的密钥。', 'URL और कुंजी केवल इसी ब्राउज़र में सहेजी जाती हैं। अपने डोमेन तक सीमित कुंजी उपयोग करें।', 'L’URL et la clé sont enregistrées uniquement dans ce navigateur. Utilisez une clé limitée à votre domaine.', 'URL und Schlüssel werden nur in diesem Browser gespeichert. Verwenden Sie einen auf Ihre Domain beschränkten Schlüssel.'],

  // Categories
  cat_rest: ['Рестораны и кафе', 'Restaurants & Cafes', 'Restaurantes y cafés', '餐厅与咖啡馆', 'रेस्टोरेंट और कैफे', 'Restaurants et cafés', 'Restaurants & Cafés'],
  cat_retail: ['Розничная торговля', 'Retail', 'Comercio minorista', '零售', 'खुदरा', 'Commerce de détail', 'Einzelhandel'],
  cat_re: ['Недвижимость', 'Real Estate', 'Bienes raíces', '房地产', 'रियल एस्टेट', 'Immobilier', 'Immobilien'],
  cat_man: ['Производство', 'Manufacturing', 'Manufactura', '制造业', 'निर्माण', 'Fabrication', 'Fertigung'],
  cat_svc: ['Услуги', 'Services', 'Servicios', '服务业', 'सेवाएँ', 'Services', 'Dienstleistungen'],
  cat_log: ['Логистика', 'Logistics', 'Logística', '物流', 'लॉजिस्टिक्स', 'Logistique', 'Logistik'],
  cat_edu: ['Образование', 'Education', 'Educación', '教育', 'शिक्षा', 'Éducation', 'Bildung'],
  cat_hc: ['Здравоохранение', 'Healthcare', 'Salud', '医疗', 'स्वास्थ्य', 'Santé', 'Gesundheitswesen'],
  cat_hotel: ['Отели', 'Hotels', 'Hoteles', '酒店', 'होटल', 'Hôtels', 'Hotels'],
  cat_oth: ['Другое', 'Other', 'Otro', '其他', 'अन्य', 'Autres', 'Sonstiges'],

  // Statuses
  st_unverified: ['не проверено', 'unverified', 'sin verificar', '未核实', 'असत्यापित', 'non vérifié', 'ungeprüft'],
  st_verified: ['проверено', 'verified', 'verificado', '已核实', 'सत्यापित', 'vérifié', 'geprüft'],
  st_demo: ['DEMO', 'DEMO', 'DEMO', 'DEMO', 'DEMO', 'DEMO', 'DEMO'],

  // Common
  c_save: ['Сохранить', 'Save', 'Guardar', '保存', 'सहेजें', 'Enregistrer', 'Speichern'],
  c_cancel: ['Отмена', 'Cancel', 'Cancelar', '取消', 'रद्द करें', 'Annuler', 'Abbrechen'],
  c_delete: ['Удалить', 'Delete', 'Eliminar', '删除', 'हटाएँ', 'Supprimer', 'Löschen'],
  c_edit: ['Изменить', 'Edit', 'Editar', '编辑', 'संपादित करें', 'Modifier', 'Bearbeiten'],
  c_close: ['Закрыть', 'Close', 'Cerrar', '关闭', 'बंद करें', 'Fermer', 'Schließen'],
  c_search: ['Поиск', 'Search', 'Buscar', '搜索', 'खोज', 'Rechercher', 'Suchen'],
  c_loading: ['Загрузка…', 'Loading…', 'Cargando…', '加载中…', 'लोड हो रहा है…', 'Chargement…', 'Laden…'],
  c_refresh: ['Обновить', 'Refresh', 'Actualizar', '刷新', 'रीफ़्रेश करें', 'Actualiser', 'Aktualisieren'],
  c_open: ['Открыть', 'Open', 'Abrir', '打开', 'खोलें', 'Ouvrir', 'Öffnen'],
  c_copy: ['Копия', 'Copy', 'Copiar', '复制', 'प्रतिलिपि', 'Copier', 'Kopie'],
  c_export: ['Экспорт', 'Export', 'Exportar', '导出', 'निर्यात', 'Exporter', 'Export'],
  c_none: ['нет', 'none', 'ninguno', '无', 'कोई नहीं', 'aucun', 'keine'],
  c_all: ['Все', 'All', 'Todos', '全部', 'सभी', 'Tous', 'Alle'],
  c_reg: ['Регион', 'Region', 'Región', '地区', 'क्षेत्र', 'Région', 'Region'],

  // Auth
  auth_email: ['Email', 'Email', 'Correo electrónico', '邮箱', 'ईमेल', 'E-mail', 'E-Mail'],
  auth_password: ['Пароль', 'Password', 'Contraseña', '密码', 'पासवर्ड', 'Mot de passe', 'Passwort'],
  auth_password_hint: ['Пароль (от 8 символов)', 'Password (8+ characters)', 'Contraseña (8+ caracteres)', '密码（至少 8 个字符）', 'पासवर्ड (8+ अक्षर)', 'Mot de passe (8+ caractères)', 'Passwort (min. 8 Zeichen)'],
  auth_name: ['Имя', 'Name', 'Nombre', '姓名', 'नाम', 'Nom', 'Name'],
  auth_login_btn: ['Войти', 'Sign in', 'Iniciar sesión', '登录', 'साइन इन', 'Se connecter', 'Anmelden'],
  auth_logging: ['Вход…', 'Signing in…', 'Iniciando sesión…', '登录中…', 'साइन इन हो रहा है…', 'Connexion…', 'Anmeldung…'],
  auth_login_error: ['Не удалось войти: проверьте email и пароль.', 'Sign-in failed: check your email and password.', 'Error al iniciar sesión: revise su correo y contraseña.', '登录失败：请检查邮箱和密码。', 'साइन इन विफल: ईमेल और पासवर्ड जाँचें।', 'Échec de la connexion : vérifiez votre e-mail et votre mot de passe.', 'Anmeldung fehlgeschlagen: E-Mail und Passwort prüfen.'],
  auth_disabled_error: ['Аккаунт отключён владельцем платформы. Вход невозможен.', 'This account has been disabled by the platform owner. Sign-in is not possible.', 'Esta cuenta fue desactivada por el propietario de la plataforma. No se puede iniciar sesión.', '该账户已被平台所有者停用，无法登录。', 'यह खाता प्लेटफ़ॉर्म स्वामी द्वारा अक्षम किया गया है। साइन इन संभव नहीं है।', 'Ce compte a été désactivé par le propriétaire de la plateforme. Connexion impossible.', 'Dieses Konto wurde vom Plattforminhaber deaktiviert. Anmeldung nicht möglich.'],
  auth_register_btn: ['Создать аккаунт', 'Create account', 'Crear cuenta', '创建账户', 'खाता बनाएँ', 'Créer un compte', 'Konto erstellen'],
  auth_creating: ['Создание…', 'Creating…', 'Creando…', '创建中…', 'बनाया जा रहा है…', 'Création…', 'Wird erstellt…'],
  auth_register_error: ['Не удалось создать аккаунт: возможно, такой email уже зарегистрирован.', 'Could not create an account: this email may already be registered.', 'No se pudo crear la cuenta: es posible que este correo ya esté registrado.', '无法创建账户：该邮箱可能已注册。', 'खाता नहीं बनाया जा सका: यह ईमेल पहले से पंजीकृत हो सकता है।', 'Impossible de créer un compte : cet e-mail est peut-être déjà enregistré.', 'Konto konnte nicht erstellt werden: E-Mail ist möglicherweise bereits registriert.'],
  auth_no_account: ['Нет аккаунта?', 'No account?', '¿Sin cuenta?', '还没有账户？', 'खाता नहीं है?', 'Pas de compte ?', 'Kein Konto?'],
  auth_have_account: ['Уже есть аккаунт?', 'Already have an account?', '¿Ya tiene una cuenta?', '已有账户？', 'पहले से खाता है?', 'Déjà un compte ?', 'Bereits ein Konto?'],
  auth_register_link: ['Зарегистрируйтесь', 'Register', 'Regístrese', '注册', 'रजिस्टर करें', 'Inscrivez-vous', 'Registrieren'],
  auth_login_link: ['Войдите', 'Sign in', 'Inicie sesión', '登录', 'साइन इन करें', 'Connectez-vous', 'Anmelden'],
  auth_forgot: ['Забыли пароль?', 'Forgot password?', '¿Olvidó la contraseña?', '忘记密码？', 'पासवर्ड भूल गए?', 'Mot de passe oublié ?', 'Passwort vergessen?'],
  auth_reset_btn: ['Восстановить пароль', 'Reset password', 'Restablecer contraseña', '重置密码', 'पासवर्ड रीसेट करें', 'Réinitialiser le mot de passe', 'Passwort zurücksetzen'],
  auth_reset_sent: ['Письмо со ссылкой для восстановления отправлено на {email}. Проверьте почту.', 'A recovery link has been sent to {email}. Check your inbox.', 'Se envió un enlace de recuperación a {email}. Revise su buzón.', '恢复链接已发送至 {email}，请查收。', 'रिकवरी लिंक {email} पर भेजा गया है। इनबॉक्स देखें।', 'Un lien de récupération a été envoyé à {email}. Vérifiez votre boîte mail.', 'Ein Wiederherstellungslink wurde an {email} gesendet. Prüfen Sie Ihr Postfach.'],
  auth_reset_error: ['Не удалось отправить письмо. Проверьте адрес.', 'Could not send the email. Check the address.', 'No se pudo enviar el correo. Verifique la dirección.', '邮件发送失败。请检查地址。', 'ईमेल नहीं भेजा जा सका। पता जाँचें।', 'Impossible d’envoyer l’e-mail. Vérifiez l’adresse.', 'E-Mail konnte nicht gesendet werden. Adresse prüfen.'],
  auth_back_login: ['Вернуться ко входу', 'Back to sign in', 'Volver a iniciar sesión', '返回登录', 'साइन इन पर वापस', 'Retour à la connexion', 'Zurück zur Anmeldung'],
  auth_signout: ['Выйти', 'Sign out', 'Cerrar sesión', '退出', 'साइन आउट', 'Se déconnecter', 'Abmelden'],
  auth_sending: ['Отправка…', 'Sending…', 'Enviando…', '发送中…', 'भेजा जा रहा है…', 'Envoi…', 'Wird gesendet…'],

  // Contact form
  ct_name: ['Имя', 'Name', 'Nombre', '姓名', 'नाम', 'Nom', 'Name'],
  ct_company: ['Компания', 'Company', 'Empresa', '公司', 'कंपनी', 'Entreprise', 'Unternehmen'],
  ct_email: ['Контактный email', 'Contact email', 'Correo de contacto', '联系邮箱', 'संपर्क ईमेल', 'E-mail de contact', 'Kontakt-E-Mail'],
  ct_topic: ['Направление интереса', 'Area of interest', 'Área de interés', '感兴趣的方向', 'रुचि का क्षेत्र', 'Domaine d’intérêt', 'Interessengebiet'],
  ct_topic1: ['Анализ конкурентов', 'Competitor analysis', 'Análisis de competidores', '竞争对手分析', 'प्रतिस्पर्धी विश्लेषण', 'Analyse concurrentielle', 'Wettbewerbsanalyse'],
  ct_topic2: ['Исследование рынка', 'Market research', 'Estudio de mercado', '市场研究', 'बाज़ार अनुसंधान', 'Étude de marché', 'Marktforschung'],
  ct_topic3: ['Позиционирование', 'Positioning', 'Posicionamiento', '定位', 'पोज़िशनिंग', 'Positionnement', 'Positionierung'],
  ct_topic4: ['Другое', 'Other', 'Otro', '其他', 'अन्य', 'Autres', 'Sonstiges'],
  ct_task: ['Краткое описание задачи', 'Short task description', 'Breve descripción de la tarea', '任务简述', 'कार्य का संक्षिप्त विवरण', 'Brève description de la tâche', 'Kurzbeschreibung der Aufgabe'],
  ct_send: ['Отправить запрос', 'Send request', 'Enviar solicitud', '发送请求', 'अनुरोध भेजें', 'Envoyer la demande', 'Anfrage senden'],
  ct_err_name: ['Укажите имя.', 'Please enter your name.', 'Indique su nombre.', '请填写姓名。', 'कृपया नाम दर्ज करें।', 'Veuillez indiquer votre nom.', 'Bitte Namen angeben.'],
  ct_err_email: ['Укажите корректный email.', 'Please enter a valid email.', 'Indique un correo válido.', '请填写有效邮箱。', 'कृपया मान्य ईमेल दर्ज करें।', 'Veuillez saisir un e-mail valide.', 'Bitte gültige E-Mail angeben.'],
  ct_err_msg: ['Опишите задачу (не менее 10 символов).', 'Describe your task (at least 10 characters).', 'Describa la tarea (mínimo 10 caracteres).', '请描述任务（至少 10 个字符）。', 'कार्य का वर्णन करें (कम से कम 10 अक्षर)।', 'Décrivez la tâche (au moins 10 caractères).', 'Beschreiben Sie die Aufgabe (min. 10 Zeichen).'],
  ct_err_send: ['Не удалось отправить запрос. Попробуйте ещё раз позже.', 'Could not send the request. Please try again later.', 'No se pudo enviar la solicitud. Inténtelo más tarde.', '发送失败。请稍后再试。', 'अनुरोध नहीं भेजा जा सका। बाद में पुनः प्रयास करें।', 'Impossible d’envoyer la demande. Réessayez plus tard.', 'Anfrage konnte nicht gesendet werden. Bitte später erneut versuchen.'],
  ct_ok_title: ['Запрос отправлен.', 'Request sent.', 'Solicitud enviada.', '请求已发送。', 'अनुरोध भेजा गया।', 'Demande envoyée.', 'Anfrage gesendet.'],
  ct_ok_text: ['Мы свяжемся с вами по указанному email.', 'We will contact you at the email you provided.', 'Le contactaremos en el correo indicado.', '我们将通过您留下的邮箱与您联系。', 'हम आपके दिए गए ईमेल पर संपर्क करेंगे।', 'Nous vous contacterons à l’adresse indiquée.', 'Wir melden uns unter Ihrer E-Mail-Adresse.'],
  ct_note: ['Заявка сохраняется на сервере платформы и видна только владельцу.', 'Submissions are stored on the platform server and visible only to the owner.', 'Las solicitudes se guardan en el servidor de la plataforma y solo las ve el propietario.', '提交内容保存在平台服务器上，仅所有者可见。', 'सबमिशन प्लेटफ़ॉर्म सर्वर पर सहेजे जाते हैं और केवल स्वामी को दिखाई देते हैं।', 'Les demandes sont stockées sur le serveur de la plateforme et visibles uniquement par le propriétaire.', 'Anfragen werden auf dem Plattformserver gespeichert und nur dem Inhaber angezeigt.'],

  // Admin
  ad_tab_stats: ['Статистика', 'Statistics', 'Estadísticas', '统计', 'आंकड़े', 'Statistiques', 'Statistiken'],
  ad_tab_users: ['Пользователи', 'Users', 'Usuarios', '用户', 'उपयोगकर्ता', 'Utilisateurs', 'Benutzer'],
  ad_tab_leads: ['Заявки', 'Submissions', 'Solicitudes', '提交', 'सबमिशन', 'Demandes', 'Anfragen'],
  ad_tab_sources: ['Источники', 'Sources', 'Fuentes', '来源', 'स्रोत', 'Sources', 'Quellen'],
  ad_need_owner: ['Доступ только для владельца платформы после входа.', 'Access is restricted to the platform owner after sign-in.', 'Acceso reservado al propietario de la plataforma tras iniciar sesión.', '登录后仅平台所有者可访问。', 'साइन इन के बाद केवल प्लेटफ़ॉर्म स्वामी के लिए पहुँच।', 'Accès réservé au propriétaire de la plateforme après connexion.', 'Zugang nur für den Plattforminhaber nach Anmeldung.'],
  ad_forbidden: ['Доступ запрещён: раздел только для владельца платформы.', 'Access denied: this section is for the platform owner only.', 'Acceso denegado: esta sección es solo para el propietario de la plataforma.', '访问被拒绝：此板块仅限平台所有者。', 'पहुँच अस्वीकृत: यह अनुभाग केवल प्लेटफ़ॉर्म स्वामी के लिए है।', 'Accès refusé : section réservée au propriétaire de la plateforme.', 'Zugriff verweigert: Bereich nur für den Plattforminhaber.'],
  ad_load_error: ['Не удалось загрузить данные админ-панели.', 'Could not load admin panel data.', 'No se pudieron cargar los datos del panel.', '无法加载管理面板数据。', 'एडमिन पैनल डेटा लोड नहीं हो सका।', 'Impossible de charger les données du panneau.', 'Admin-Daten konnten nicht geladen werden.'],
  ad_users_none: ['Пользователей пока нет', 'No users yet', 'Aún no hay usuarios', '暂无用户', 'अभी कोई उपयोगकर्ता नहीं', 'Aucun utilisateur pour l’instant', 'Noch keine Benutzer'],
  ad_role_owner: ['владелец', 'owner', 'propietario', '所有者', 'स्वामी', 'propriétaire', 'Inhaber'],
  ad_role_user: ['пользователь', 'user', 'usuario', '用户', 'उपयोगकर्ता', 'utilisateur', 'Benutzer'],
  ad_this_is_you: ['это вы', 'this is you', 'es usted', '这是您', 'यह आप हैं', 'c’est vous', 'das sind Sie'],
  ad_enable: ['Включить', 'Enable', 'Activar', '启用', 'सक्षम करें', 'Activer', 'Aktivieren'],
  ad_disable: ['Отключить', 'Disable', 'Desactivar', '停用', 'अक्षम करें', 'Désactiver', 'Deaktivieren'],
  ad_enabled_note: ['Аккаунт включён.', 'Account enabled.', 'Cuenta activada.', '账户已启用。', 'खाता सक्षम किया गया।', 'Compte activé.', 'Konto aktiviert.'],
  ad_disabled_note: ['Аккаунт отключён: вход для пользователя заблокирован.', 'Account disabled: the user can no longer sign in.', 'Cuenta desactivada: el usuario ya no puede iniciar sesión.', '账户已停用：用户无法再登录。', 'खाता अक्षम: उपयोगकर्ता अब साइन इन नहीं कर सकता।', 'Compte désactivé : l’utilisateur ne peut plus se connecter.', 'Konto deaktiviert: Der Benutzer kann sich nicht mehr anmelden.'],
  ad_disable_error: ['Не удалось изменить статус: ', 'Could not change the status: ', 'No se pudo cambiar el estado: ', '无法更改状态：', 'स्थिति बदलने में विफल: ', 'Impossible de changer le statut : ', 'Status konnte nicht geändert werden: '],
  ad_leads_none: ['Заявок пока нет', 'No submissions yet', 'Aún no hay solicitudes', '暂无提交', 'अभी कोई सबमिशन नहीं', 'Aucune demande pour l’instant', 'Noch keine Anfragen'],
  ad_st_connected: ['подключено', 'connected', 'conectado', '已连接', 'जुड़ा हुआ', 'connecté', 'verbunden'],
  ad_st_planned: ['планируется', 'planned', 'planificado', '计划中', 'योजनाबद्ध', 'planifié', 'geplant'],
  ad_col_email: ['Email', 'Email', 'Correo', '邮箱', 'ईमेल', 'E-mail', 'E-Mail'],
  ad_col_role: ['Роль', 'Role', 'Rol', '角色', 'भूमिका', 'Rôle', 'Rolle'],
  ad_col_created: ['Регистрация', 'Registered', 'Registro', '注册时间', 'पंजीकरण', 'Inscription', 'Registrierung'],
  ad_col_status: ['Статус', 'Status', 'Estado', '状态', 'स्थिति', 'Statut', 'Status'],
  ad_col_source: ['Источник', 'Source', 'Fuente', '来源', 'स्रोत', 'Source', 'Quelle'],
  ad_col_note: ['Примечание', 'Note', 'Nota', '备注', 'टिप्पणी', 'Remarque', 'Hinweis'],
  ad_stat_users: ['Пользователи', 'Users', 'Usuarios', '用户', 'उपयोगकर्ता', 'Utilisateurs', 'Benutzer'],
  ad_stat_studies: ['Исследования', 'Studies', 'Estudios', '研究', 'अध्ययन', 'Études', 'Studien'],
  ad_stat_companies: ['Компании в исследованиях', 'Companies in studies', 'Empresas en estudios', '研究中的公司', 'अध्ययनों में कंपनियाँ', 'Entreprises dans les études', 'Unternehmen in Studien'],
  ad_stat_geo: ['Гео-объекты', 'Geo objects', 'Objetos geográficos', '地理对象', 'जियो ऑब्जेक्ट', 'Objets géographiques', 'Geo-Objekte'],
  ad_stat_leads: ['Заявки с формы', 'Form submissions', 'Solicitudes del formulario', '表单提交', 'फ़ॉर्म सबमिशन', 'Demandes du formulaire', 'Formular-Anfragen'],
  ad_stat_demo: ['Демо-исследования', 'Demo studies', 'Estudios de demostración', '演示研究', 'डेमो अध्ययन', 'Études de démonstration', 'Demo-Studien'],

  // Machine-translation notice (from the original prototype)
  mt: ['', 'Machine translation, not reviewed by a native speaker.', 'Traducción automática, no revisada por un hablante nativo.', '机器翻译，未经母语人士审校。', 'मशीनी अनुवाद, किसी मूल वक्ता द्वारा जाँचा नहीं गया।', 'Traduction automatique, non relue par un locuteur natif.', 'Maschinelle Übersetzung, nicht von Muttersprachlern geprüft.'],
  mt_dismiss: ['Понятно', 'Got it', 'Entendido', '知道了', 'समझ गया', 'Compris', 'Verstanden'],

  // Source import
  im_desc: ['Получение организаций из OpenStreetMap по выбранной категории и прямоугольной области (юг, запад, север, восток — в градусах, не более 0.5°). Данные приходят с реального открытого API, у каждого объекта сохраняется ссылка на первоисточник.', 'Fetching organizations from OpenStreetMap by category and a rectangular area (south, west, north, east — in degrees, max 0.5°). Data comes from a real open API; each object keeps a link to its source.', 'Obtención de organizaciones de OpenStreetMap por categoría y área rectangular (sur, oeste, norte, este — en grados, máx. 0.5°). Los datos provienen de una API abierta real; cada objeto guarda un enlace a su fuente.', '按类别和矩形区域（南、西、北、东 — 单位为度，最大 0.5°）从 OpenStreetMap 获取组织数据。数据来自真实的开放 API，每个对象都保留来源链接。', 'श्रेणी और आयताकार क्षेत्र (दक्षिण, पश्चिम, उत्तर, पूर्व — डिग्री में, अधिकतम 0.5°) से OpenStreetMap से संगठन प्राप्त करना। डेटा वास्तविक खुले API से आता है; प्रत्येक ऑब्जेक्ट के साथ स्रोत लिंक सहेजा जाता है।', 'Récupération d’organisations depuis OpenStreetMap par catégorie et zone rectangulaire (sud, ouest, nord, est — en degrés, max 0.5°). Les données proviennent d’une véritable API ouverte ; chaque objet conserve un lien vers sa source.', 'Abrufen von Organisationen aus OpenStreetMap nach Kategorie und rechteckigem Gebiet (Süd, West, Nord, Ost — in Grad, max. 0.5°). Daten stammen von einer echten offenen API; jedes Objekt speichert einen Quellenlink.'],
  im_south: ['Юг (lat)', 'South (lat)', 'Sur (lat)', '南（纬度）', 'दक्षिण (lat)', 'Sud (lat)', 'Süd (lat)'],
  im_west: ['Запад (lon)', 'West (lon)', 'Oeste (lon)', '西（经度）', 'पश्चिम (lon)', 'Ouest (lon)', 'West (lon)'],
  im_north: ['Север (lat)', 'North (lat)', 'Norte (lat)', '北（纬度）', 'उत्तर (lat)', 'Nord (lat)', 'Nord (lat)'],
  im_east: ['Восток (lon)', 'East (lon)', 'Este (lon)', '东（经度）', 'पूर्व (lon)', 'Est (lon)', 'Ost (lon)'],
  im_fetch: ['Получить данные из источника', 'Fetch data from the source', 'Obtener datos de la fuente', '从来源获取数据', 'स्रोत से डेटा प्राप्त करें', 'Récupérer les données de la source', 'Daten aus der Quelle abrufen'],
  im_save_n: ['Сохранить {n} в базу', 'Save {n} to the database', 'Guardar {n} en la base de datos', '保存 {n} 条到数据库', '{n} को डेटाबेस में सहेजें', 'Enregistrer {n} dans la base', '{n} in der Datenbank speichern'],
  im_saving: ['Сохранение…', 'Saving…', 'Guardando…', '保存中…', 'सहेजा जा रहा है…', 'Enregistrement…', 'Speichern…'],
  im_received: ['Получено объектов: {n}. Источник: {src}. Лицензия: {lic}.', 'Objects received: {n}. Source: {src}. License: {lic}.', 'Objetos recibidos: {n}. Fuente: {src}. Licencia: {lic}.', '已接收对象：{n}。来源：{src}。许可：{lic}。', 'प्राप्त ऑब्जेक्ट: {n}। स्रोत: {src}। लाइसेंस: {lic}।', 'Objets reçus : {n}. Source : {src}. Licence : {lic}.', 'Empfangene Objekte: {n}. Quelle: {src}. Lizenz: {lic}.'],
  im_err_source: ['Источник недоступен.', 'The source is unavailable.', 'La fuente no está disponible.', '来源不可用。', 'स्रोत उपलब्ध नहीं है।', 'La source est indisponible.', 'Die Quelle ist nicht verfügbar.'],
  im_err_unexpected: ['Неожиданный ответ источника.', 'Unexpected response from the source.', 'Respuesta inesperada de la fuente.', '来源返回意外响应。', 'स्रोत से अप्रत्याशित प्रतिक्रिया।', 'Réponse inattendue de la source.', 'Unerwartete Antwort der Quelle.'],
  im_err_net: ['Не удалось связаться с сервером.', 'Could not reach the server.', 'No se pudo contactar con el servidor.', '无法连接服务器。', 'सर्वर से संपर्क नहीं हो सका।', 'Impossible de contacter le serveur.', 'Server konnte nicht erreicht werden.'],
  im_need_auth: ['Сохранение в базу доступно после входа.', 'Saving to the database is available after sign-in.', 'Guardar en la base de datos está disponible tras iniciar sesión.', '登录后才能保存到数据库。', 'डेटाबेस में सहेजना साइन इन के बाद उपलब्ध है।', 'L’enregistrement en base est disponible après connexion.', 'Das Speichern in der Datenbank ist nach Anmeldung möglich.'],
  im_dupe_check_err: ['Не удалось проверить дубликаты: ', 'Could not check for duplicates: ', 'No se pudieron comprobar los duplicados: ', '无法检查重复项：', 'डुप्लिकेट जाँच नहीं हो सकी: ', 'Impossible de vérifier les doublons : ', 'Duplikate konnten nicht geprüft werden: '],
  im_saved: ['Сохранено в базу: {saved} из {total} (пропущено дубликатов: {skipped}). Статус: «не проверено», первоисточник указан у каждого объекта.', 'Saved to the database: {saved} of {total} ({skipped} duplicates skipped). Status: "unverified"; the original source is linked on each object.', 'Guardados en la base: {saved} de {total} ({skipped} duplicados omitidos). Estado: "sin verificar"; cada objeto tiene enlace a su fuente original.', '已保存到数据库：{saved}/{total}（跳过重复：{skipped}）。状态："未核实"，每个对象均附原始来源链接。', 'डेटाबेस में सहेजा गया: {saved}/{total} ({skipped} डुप्लिकेट छोड़े)। स्थिति: "असत्यापित"; प्रत्येक ऑब्जेक्ट पर मूल स्रोत लिंक है।', 'Enregistrés en base : {saved} sur {total} ({skipped} doublons ignorés). Statut : « non vérifié » ; chaque objet contient un lien vers sa source d’origine.', 'In der Datenbank gespeichert: {saved} von {total} ({skipped} Duplikate übersprungen). Status: „ungeprüft“; jedes Objekt enthält einen Link zur Originalquelle.'],
  im_col_name: ['Название', 'Name', 'Nombre', '名称', 'नाम', 'Nom', 'Name'],
  im_col_addr: ['Адрес', 'Address', 'Dirección', '地址', 'पता', 'Adresse', 'Adresse'],
  im_col_coords: ['Координаты', 'Coordinates', 'Coordenadas', '坐标', 'निर्देशांक', 'Coordonnées', 'Koordinaten'],

  // Dashboard
  db_overview: ['Обзор платформы. Разделы с пометкой DEMO пока не содержат реальных данных и расчётов — это демонстрационные модули.', 'Platform overview. Sections marked DEMO contain no real data or calculations yet — they are demo modules.', 'Resumen de la plataforma. Las secciones marcadas DEMO aún no contienen datos ni cálculos reales: son módulos de demostración.', '平台概览。标记为 DEMO 的板块暂无真实数据和计算 — 仅为演示模块。', 'प्लेटफ़ॉर्म का अवलोकन। DEMO चिह्नित अनुभागों में अभी कोई वास्तविक डेटा या गणना नहीं है — ये डेमो मॉड्यूल हैं।', 'Aperçu de la plateforme. Les sections marquées DEMO ne contiennent pas encore de données ni de calculs réels — ce sont des modules de démonstration.', 'Plattformübersicht. Mit DEMO markierte Bereiche enthalten noch keine echten Daten oder Berechnungen — es sind Demo-Module.'],
  db_my_studies: ['Мои исследования Market Radar', 'My Market Radar studies', 'Mis estudios de Market Radar', '我的 Market Radar 研究', 'मेरे Market Radar अध्ययन', 'Mes études Market Radar', 'Meine Market-Radar-Studien'],
  db_signin: ['вход', 'sign in', 'iniciar sesión', '登录', 'साइन इन', 'connexion', 'Anmeldung'],
  db_geo_public: ['Объектов в GeoRadar (публичных)', 'GeoRadar objects (public)', 'Objetos en GeoRadar (públicos)', 'GeoRadar 对象（公开）', 'GeoRadar ऑब्जेक्ट (सार्वजनिक)', 'Objets GeoRadar (publics)', 'GeoRadar-Objekte (öffentlich)'],
  db_geo_demo: ['Объектов DEMO', 'DEMO objects', 'Objetos DEMO', 'DEMO 对象', 'DEMO ऑब्जेक्ट', 'Objets DEMO', 'DEMO-Objekte'],
  db_library: ['Research Library', 'Research Library', 'Research Library', '研究资料库', 'रिसर्च लाइब्रेरी', 'Bibliothèque de recherche', 'Research-Bibliothek'],
  db_open: ['открыть', 'open', 'abrir', '打开', 'खोलें', 'ouvrir', 'öffnen'],
  db_open_arrow: ['Открыть →', 'Open →', 'Abrir →', '打开 →', 'खोलें →', 'Ouvrir →', 'Öffnen →'],

  // Library
  lb_need_login: ['Библиотека сохранённых исследований доступна после входа.', 'The library of saved studies is available after sign-in.', 'La biblioteca de estudios guardados está disponible tras iniciar sesión.', '登录后可使用已保存研究的资料库。', 'सहेजे गए अध्ययनों की लाइब्रेरी साइन इन के बाद उपलब्ध है।', 'La bibliothèque des études enregistrées est disponible après connexion.', 'Die Bibliothek gespeicherter Studien ist nach Anmeldung verfügbar.'],
  lb_col_created: ['Создано', 'Created', 'Creado', '创建时间', 'बनाया गया', 'Créé', 'Erstellt'],

  // Coming Soon
  cs_badge: ['Coming Soon — раздел не реализован', 'Coming Soon — section not implemented', 'Coming Soon — sección no implementada', '即将推出 — 板块尚未实现', 'Coming Soon — अनुभाग लागू नहीं है', 'Coming Soon — section non implémentée', 'Coming Soon — Bereich nicht umgesetzt'],
  cs_generic: ['Этот раздел пока не реализован: в нём нет данных и расчётов.', 'This section is not implemented yet: it has no data or calculations.', 'Esta sección aún no está implementada: no tiene datos ni cálculos.', '此板块尚未实现：暂无数据和计算。', 'यह अनुभाग अभी लागू नहीं है: इसमें कोई डेटा या गणना नहीं है।', 'Cette section n’est pas encore implémentée : aucune donnée ni calcul.', 'Dieser Bereich ist noch nicht umgesetzt: keine Daten oder Berechnungen.'],
  cs_honest: ['Мы не показываем вымышленные данные и не имитируем работу аналитики. Как только соответствующий открытый источник будет подключён, раздел появится в работе.', 'We do not show fictional data or imitate analytics. As soon as the corresponding open source is connected, the section will go live.', 'No mostramos datos ficticios ni imitamos el análisis. En cuanto se conecte la fuente abierta correspondiente, la sección entrará en funcionamiento.', '我们不展示虚构数据，也不模仿分析功能。一旦相应的开放数据源接入，该板块即上线。', 'हम काल्पनिक डेटा नहीं दिखाते और विश्लेषण की नकल नहीं करते। संबंधित खुला स्रोत जुड़ते ही अनुभाग चालू हो जाएगा।', 'Nous n’affichons pas de données fictives et n’imitons pas l’analyse. Dès que la source ouverte correspondante sera connectée, la section sera active.', 'Wir zeigen keine erfundenen Daten und simulieren keine Analytik. Sobald die entsprechende offene Quelle angebunden ist, geht der Bereich live.'],
  cs_home: ['На главную', 'Back to home', 'Volver al inicio', '返回首页', 'होम पर वापस', 'Retour à l’accueil', 'Zur Startseite'],
  cs_other: ['Другие разделы', 'Other sections', 'Otras secciones', '其他板块', 'अन्य अनुभाग', 'Autres sections', 'Weitere Bereiche'],
  cs_text_procurement: ['Открытые сведения о закупках и тендерах: поиск по профилю компании, оценка соответствия, отслеживание сроков. Раздел появится после подключения открытого источника данных о закупках.', 'Open information on procurement and tenders: search by company profile, compliance assessment, deadline tracking. The section will appear after an open procurement data source is connected.', 'Información abierta sobre compras y licitaciones: búsqueda por perfil de empresa, evaluación de cumplimiento, seguimiento de plazos. La sección aparecerá tras conectar una fuente abierta de datos de compras.', '采购与招标的公开信息：按公司画像搜索、合规评估、截止日期跟踪。接入开放采购数据源后上线。', 'खरीद और टेंडर की खुली जानकारी: कंपनी प्रोफ़ाइल द्वारा खोज, अनुपालन मूल्यांकन, समय-सीमा ट्रैकिंग। खुला खरीद डेटा स्रोत जुड़ने के बाद अनुभाग आएगा।', 'Informations ouvertes sur les achats et appels d’offres : recherche par profil d’entreprise, évaluation de conformité, suivi des échéances. La section apparaîtra après la connexion d’une source ouverte de données d’achats.', 'Offene Informationen zu Beschaffungen und Ausschreibungen: Suche nach Firmenprofil, Compliance-Bewertung, Fristenverfolgung. Der Bereich erscheint nach Anbindung einer offenen Beschaffungsdatenquelle.'],
  cs_text_partnership: ['Поиск потенциальных партнёров по отрасли и географии: взаимное продвижение, поставки, подряд, совместные события. Раздел появится после наполнения каталога и подключения источников.', 'Finding potential partners by industry and geography: cross-promotion, supply, contracting, joint events. The section will appear after the directory is populated and sources are connected.', 'Búsqueda de socios potenciales por industria y geografía: promoción cruzada, suministro, contratación, eventos conjuntos. La sección aparecerá tras poblar el directorio y conectar fuentes.', '按行业和地区寻找潜在合作伙伴：互推、供应、承包、联合活动。目录充实且数据源接入后上线。', 'उद्योग और भूगोल द्वारा संभावित भागीदारों की खोज: क्रॉस-प्रमोशन, आपूर्ति, ठेका, संयुक्त कार्यक्रम। निर्देशिका भरने और स्रोत जुड़ने के बाद अनुभाग आएगा।', 'Recherche de partenaires potentiels par secteur et géographie : promotion croisée, fourniture, sous-traitance, événements conjoints. La section apparaîtra après le remplissage de l’annuaire et la connexion des sources.', 'Suche potenzieller Partner nach Branche und Geografie: Kreuzpromotion, Lieferung, Vergabe, gemeinsame Veranstaltungen. Der Bereich erscheint nach Befüllung des Verzeichnisses und Anbindung der Quellen.'],
  cs_text_counterparty: ['Проверка контрагентов: профиль риска, подтверждённые факты, недостающая информация, история проверок. Требует подключения открытых реестров — сейчас недоступен.', 'Counterparty checks: risk profile, confirmed facts, missing information, verification history. Requires open registries to be connected — currently unavailable.', 'Verificación de contrapartes: perfil de riesgo, hechos confirmados, información faltante, historial de verificaciones. Requiere conectar registros abiertos — actualmente no disponible.', '交易对手核查：风险画像、已确认事实、缺失信息、核查历史。需接入开放登记册 — 目前不可用。', 'काउंटरपार्टी जाँच: जोखिम प्रोफ़ाइल, पुष्ट तथ्य, अनुपलब्ध जानकारी, सत्यापन इतिहास। खुले रजिस्टर जुड़ना आवश्यक — अभी अनुपलब्ध।', 'Vérification des contreparties : profil de risque, faits confirmés, informations manquantes, historique des vérifications. Nécessite la connexion de registres ouverts — actuellement indisponible.', 'Prüfung von Geschäftspartnern: Risikoprofil, bestätigte Fakten, fehlende Informationen, Prüfverlauf. Erfordert die Anbindung offener Register — derzeit nicht verfügbar.'],
  cs_text_risk: ['Реестр и матрица рисков: вероятность, влияние, уверенность, пороги уровней. Раздел в разработке.', 'Risk register and matrix: probability, impact, confidence, level thresholds. Section under development.', 'Registro y matriz de riesgos: probabilidad, impacto, confianza, umbrales de nivel. Sección en desarrollo.', '风险登记册与矩阵：概率、影响、置信度、等级阈值。开发中。', 'जोखिम रजिस्टर और मैट्रिक्स: संभावना, प्रभाव, विश्वास, स्तर सीमाएँ। विकासाधीन अनुभाग।', 'Registre et matrice des risques : probabilité, impact, confiance, seuils de niveau. Section en développement.', 'Risikoregister und -matrix: Wahrscheinlichkeit, Auswirkung, Konfidenz, Stufenschwellen. Bereich in Entwicklung.'],

  // Account
  ac_need_login: ['Личный кабинет доступен после входа.', 'Your account area is available after sign-in.', 'El área personal está disponible tras iniciar sesión.', '登录后可使用个人中心。', 'व्यक्तिगत कैबिनेट साइन इन के बाद उपलब्ध है।', 'L’espace personnel est disponible après connexion.', 'Der persönliche Bereich ist nach Anmeldung verfügbar.'],
  ac_role: ['роль', 'role', 'rol', '角色', 'भूमिका', 'rôle', 'Rolle'],
  ac_mine: ['Мои исследования', 'My studies', 'Mis estudios', '我的研究', 'मेरे अध्ययन', 'Mes études', 'Meine Studien'],
  ac_err_load: ['Не удалось загрузить библиотеку: ', 'Could not load the library: ', 'No se pudo cargar la biblioteca: ', '无法加载资料库：', 'लाइब्रेरी लोड नहीं हो सकी: ', 'Impossible de charger la bibliothèque : ', 'Bibliothek konnte nicht geladen werden: '],
  ac_none: ['Сохранённых исследований пока нет.', 'No saved studies yet.', 'Aún no hay estudios guardados.', '尚无已保存的研究。', 'अभी कोई सहेजा गया अध्ययन नहीं।', 'Aucune étude enregistrée pour l’instant.', 'Noch keine gespeicherten Studien.'],
  ac_col_title: ['Название', 'Title', 'Título', '标题', 'शीर्षक', 'Titre', 'Titel'],
  ac_col_competitors: ['Конкурентов', 'Competitors', 'Competidores', '竞争对手数', 'प्रतिस्पर्धी', 'Concurrents', 'Wettbewerber'],
  ac_col_updated: ['Изменено', 'Updated', 'Actualizado', '更新时间', 'अपडेट', 'Modifié', 'Geändert'],
  ac_open: ['Открыть', 'Open', 'Abrir', '打开', 'खोलें', 'Ouvrir', 'Öffnen'],
  ac_del_confirm: ['Удалить исследование?', 'Delete this study?', '¿Eliminar el estudio?', '删除该研究？', 'अध्ययन हटाएँ?', 'Supprimer cette étude ?', 'Studie löschen?'],
  ac_del_err: ['Не удалось удалить: ', 'Could not delete: ', 'No se pudo eliminar: ', '删除失败：', 'हटाना विफल: ', 'Impossible de supprimer : ', 'Löschen fehlgeschlagen: '],
  ac_profile: ['Данные профиля', 'Profile details', 'Datos del perfil', '个人资料', 'प्रोफ़ाइल विवरण', 'Données du profil', 'Profil-Daten'],
  ac_display_name: ['Отображаемое имя', 'Display name', 'Nombre visible', '显示名称', 'प्रदर्शित नाम', 'Nom affiché', 'Anzeigename'],
  ac_blur_hint: ['Изменения сохраняются при выходе из поля.', 'Changes are saved when you leave the field.', 'Los cambios se guardan al salir del campo.', '离开输入框时自动保存更改。', 'फ़ील्ड छोड़ते ही परिवर्तन सहेजे जाते हैं।', 'Les modifications sont enregistrées en quittant le champ.', 'Änderungen werden beim Verlassen des Feldes gespeichert.'],
};

type I18nCtx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };
const Ctx = createContext<I18nCtx>({ lang: 'ru', setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ru');

  useEffect(() => {
    const saved = window.localStorage.getItem('ha_lang');
    if (saved && (LI as readonly string[]).includes(saved)) setLangState(saved as Lang);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.localStorage.setItem('ha_lang', l);
  };

  const t = (key: string) => {
    const r = DICT[key];
    if (!r) return key;
    const i = LI.indexOf(lang);
    return r[i] || r[0];
  };

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}

/* Language dropdown with flags, like the original prototype */
export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('nav_language')}
        className="flex gap-2 items-center bg-surface border border-hair text-main rounded-[10px] px-3 py-1.5 min-h-[36px] font-semibold text-[13px] hover:border-accent transition-colors"
      >
        {FLG[lang]}
        <b>{lang.toUpperCase()}</b>
        <i className="not-italic text-muted">▾</i>
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 top-full mt-1.5 z-50 bg-surface border border-hair rounded-xl shadow-lg py-1.5 min-w-[190px] max-w-[calc(100vw-24px)]">
          {LI.map((l) => (
            <li
              key={l}
              role="option"
              aria-selected={l === lang}
              onClick={() => { setLang(l); setOpen(false); }}
              className="flex gap-2.5 items-center px-2.5 py-2.5 min-h-[44px] rounded-lg cursor-pointer hover:bg-surface2 text-main text-sm"
            >
              {FLG[l]}
              {LN[l]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
