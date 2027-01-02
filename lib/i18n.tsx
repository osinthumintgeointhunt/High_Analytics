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
  c_status: ['Статус', 'Status', 'Estado', '状态', 'स्थिति', 'Statut', 'Status'],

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
  ad_col_studies: ['Исслед.', 'Stud.', 'Est.', '研究', 'अध्य.', 'Étud.', 'Stud.'],
  ad_col_geo: ['Гео', 'Geo', 'Geo', '地理', 'जियो', 'Géo', 'Geo'],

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

  // Directory
  dir_all_cats: ['Все категории', 'All categories', 'Todas las categorías', '所有类别', 'सभी श्रेणियाँ', 'Toutes les catégories', 'Alle Kategorien'],
  dir_load_err: ['Не удалось загрузить каталог: ', 'Could not load the directory: ', 'No se pudo cargar el directorio: ', '无法加载目录：', 'निर्देशिका लोड नहीं हो सकी: ', 'Impossible de charger l’annuaire : ', 'Verzeichnis konnte nicht geladen werden: '],
  dir_no_results: ['Нет результатов.', 'No results.', 'Sin resultados.', '无结果。', 'कोई परिणाम नहीं।', 'Aucun résultat.', 'Keine Ergebnisse.'],
  dir_source: ['Источник', 'Source', 'Fuente', '来源', 'स्रोत', 'Source', 'Quelle'],
  dir_fav: ['В избранное', 'Add to favorites', 'Añadir a favoritos', '加入收藏', 'पसंदीदा में जोड़ें', 'Ajouter aux favoris', 'Zu Favoriten'],

  // Radar UI
  rd_fill_demo: ['Заполнить пример', 'Fill example', 'Rellenar ejemplo', '填写示例', 'उदाहरण भरें', 'Remplir l’exemple', 'Beispiel ausfüllen'],
  rd_new: ['Новый анализ', 'New analysis', 'Nuevo análisis', '新建分析', 'नया विश्लेषण', 'Nouvelle analyse', 'Neue Analyse'],
  rd_new_confirm: ['Начать новый анализ? Несохранённые данные будут потеряны.', 'Start a new analysis? Unsaved data will be lost.', '¿Iniciar un nuevo análisis? Se perderán los datos no guardados.', '开始新分析？未保存的数据将丢失。', 'नया विश्लेषण शुरू करें? बिना सहेजा डेटा खो जाएगा।', 'Commencer une nouvelle analyse ? Les données non enregistrées seront perdues.', 'Neue Analyse starten? Nicht gespeicherte Daten gehen verloren.'],
  rd_save_lib: ['Сохранить в библиотеку', 'Save to library', 'Guardar en la biblioteca', '保存到资料库', 'लाइब्रेरी में सहेजें', 'Enregistrer dans la bibliothèque', 'In Bibliothek speichern'],
  rd_demo_tag: ['Демонстрационные данные: компании вымышлены, это не результат реального исследования', 'Demo data: the companies are fictional, this is not a real research result', 'Datos de demostración: las empresas son ficticias, no es el resultado de una investigación real', '演示数据：公司为虚构，并非真实研究结果', 'डेमो डेटा: कंपनियाँ काल्पनिक हैं, यह वास्तविक शोध का परिणाम नहीं है', 'Données de démonstration : les entreprises sont fictives, ce n’est pas le résultat d’une recherche réelle', 'Demodaten: Die Unternehmen sind fiktiv, dies ist kein echtes Forschungsergebnis'],
  rd_company_name: ['Название компании *', 'Company name *', 'Nombre de la empresa *', '公司名称 *', 'कंपनी का नाम *', 'Nom de l’entreprise *', 'Firmenname *'],
  rd_sector: ['Сфера деятельности', 'Line of business', 'Sector de actividad', '行业', 'व्यवसाय का क्षेत्र', 'Secteur d’activité', 'Branche'],
  rd_title: ['Название исследования', 'Study title', 'Título del estudio', '研究标题', 'अध्ययन का शीर्षक', 'Titre de l’étude', 'Studientitel'],
  rd_city: ['Город или регион', 'City or region', 'Ciudad o región', '城市或地区', 'शहर या क्षेत्र', 'Ville ou région', 'Stadt oder Region'],
  rd_desc: ['Краткое описание бизнеса', 'Short business description', 'Breve descripción del negocio', '业务简述', 'व्यवसाय का संक्षिप्त विवरण', 'Brève description de l’entreprise', 'Kurzbeschreibung des Unternehmens'],
  rd_companies_scores: ['Компании и оценки (1–10)', 'Companies and scores (1–10)', 'Empresas y puntuaciones (1–10)', '公司与评分（1–10）', 'कंपनियाँ और स्कोर (1–10)', 'Entreprises et scores (1–10)', 'Unternehmen und Bewertungen (1–10)'],
  rd_competitor_ph: ['Название конкурента', 'Competitor name', 'Nombre del competidor', '竞争对手名称', 'प्रतिस्पर्धी का नाम', 'Nom du concurrent', 'Name des Wettbewerbers'],
  rd_your_company: ['Ваша компания', 'Your company', 'Su empresa', '您的公司', 'आपकी कंपनी', 'Votre entreprise', 'Ihr Unternehmen'],
  rd_comments_sources: ['Комментарии и источники ({n} / 8 подтверждено)', 'Comments and sources ({n} / 8 confirmed)', 'Comentarios y fuentes ({n} / 8 confirmados)', '注释与来源（已确认 {n}/8）', 'टिप्पणियाँ और स्रोत ({n} / 8 पुष्ट)', 'Commentaires et sources ({n} / 8 confirmés)', 'Kommentare und Quellen ({n} / 8 bestätigt)'],
  rd_comment: ['комментарий', 'comment', 'comentario', '注释', 'टिप्पणी', 'commentaire', 'Kommentar'],
  rd_source_link: ['Ссылка на источник (http…)', 'Source link (http…)', 'Enlace a la fuente (http…)', '来源链接（http…）', 'स्रोत लिंक (http…)', 'Lien vers la source (http…)', 'Quellenlink (http…)'],
  rd_confirmed_hint: ['Оценка считается подтверждённой, если указана ссылка на источник. Без ссылки это ваша субъективная оценка.', 'A score counts as confirmed if a source link is given. Without a link it is your subjective assessment.', 'La puntuación se considera confirmada si se indica un enlace a la fuente. Sin enlace es su valoración subjetiva.', '如提供来源链接，评分视为已确认；无链接则为您的主观评价。', 'स्रोत लिंक देने पर स्कोर पुष्ट माना जाता है। लिंक के बिना यह आपका व्यक्तिपरक मूल्यांकन है।', 'Le score est considéré comme confirmé si un lien vers la source est fourni. Sans lien, il s’agit de votre évaluation subjective.', 'Eine Bewertung gilt als bestätigt, wenn ein Quellenlink angegeben ist. Ohne Link ist es Ihre subjektive Einschätzung.'],
  rd_add_competitor: ['+ Добавить конкурента', '+ Add competitor', '+ Añadir competidor', '+ 添加竞争对手', '+ प्रतिस्पर्धी जोड़ें', '+ Ajouter un concurrent', '+ Wettbewerber hinzufügen'],
  rd_competitors_n: ['Конкурентов: {n} / 5', 'Competitors: {n} / 5', 'Competidores: {n} / 5', '竞争对手：{n} / 5', 'प्रतिस्पर्धी: {n} / 5', 'Concurrents : {n} / 5', 'Wettbewerber: {n} / 5'],
  rd_weights: ['Веса показателей', 'Metric weights', 'Pesos de las métricas', '指标权重', 'मेट्रिक भार', 'Poids des métriques', 'Metrik-Gewichte'],
  rd_weights_hint: ['Можно вводить любые числа: сумма автоматически приводится к 100%.', 'Enter any numbers: the sum is automatically normalized to 100%.', 'Introduzca cualquier número: la suma se normaliza automáticamente al 100%.', '可输入任意数字：总和自动归一化为 100%。', 'कोई भी संख्या दर्ज करें: योग स्वतः 100% पर सामान्य हो जाता है।', 'Saisissez des nombres quelconques : la somme est automatiquement ramenée à 100 %.', 'Beliebige Zahlen eingeben: Die Summe wird automatisch auf 100 % normalisiert.'],
  rd_generate: ['Сформировать анализ', 'Generate analysis', 'Generar análisis', '生成分析', 'विश्लेषण बनाएँ', 'Générer l’analyse', 'Analyse erstellen'],
  rd_chart: ['Радарная диаграмма', 'Radar chart', 'Diagrama de radar', '雷达图', 'रडार चार्ट', 'Diagramme radar', 'Radar-Diagramm'],
  rd_rating: ['Итоговый рейтинг (индекс 0–10)', 'Final ranking (index 0–10)', 'Clasificación final (índice 0–10)', '最终排名（指数 0–10）', 'अंतिम रैंकिंग (सूचकांक 0–10)', 'Classement final (indice 0–10)', 'Endrankings (Index 0–10)'],
  rd_matrix: ['Матрица позиционирования', 'Positioning matrix', 'Matriz de posicionamiento', '定位矩阵', 'पोज़िशनिंग मैट्रिक्स', 'Matrice de positionnement', 'Positionierungsmatrix'],
  rd_table: ['Сравнительная таблица', 'Comparison table', 'Tabla comparativa', '对比表', 'तुलनात्मक तालिका', 'Tableau comparatif', 'Vergleichstabelle'],
  rd_col_company: ['Компания', 'Company', 'Empresa', '公司', 'कंपनी', 'Entreprise', 'Unternehmen'],
  rd_col_index: ['Индекс', 'Index', 'Índice', '指数', 'सूचकांक', 'Indice', 'Index'],
  rd_unnamed: ['Без названия', 'Untitled', 'Sin nombre', '未命名', 'शीर्षकहीन', 'Sans titre', 'Ohne Titel'],
  rd_confirmed_src: ['подтверждено источником', 'confirmed by source', 'confirmado por fuente', '来源已确认', 'स्रोत द्वारा पुष्ट', 'confirmé par la source', 'durch Quelle bestätigt'],
  rd_strengths: ['Сильные и слабые стороны', 'Strengths and weaknesses', 'Fortalezas y debilidades', '优势与劣势', 'शक्तियाँ और कमज़ोरियाँ', 'Forces et faiblesses', 'Stärken und Schwächen'],
  rd_top3: ['Три сильнейших:', 'Three strongest:', 'Las tres más fuertes:', '三个最强项：', 'तीन सबसे मज़बूत:', 'Les trois plus fortes :', 'Die drei stärksten:'],
  rd_low3: ['Три слабейших:', 'Three weakest:', 'Las tres más débiles:', '三个最弱项：', 'तीन सबसे कमज़ोर:', 'Les trois plus faibles :', 'Die drei schwächsten:'],
  rd_vs_competitors: ['Сравнение с конкурентами', 'Comparison with competitors', 'Comparación con los competidores', '与竞争对手的比较', 'प्रतिस्पर्धियों से तुलना', 'Comparaison avec les concurrents', 'Vergleich mit Wettbewerbern'],
  rd_comps_stronger: ['Конкуренты сильнее (от 1 балла):', 'Competitors are stronger (by 1+ point):', 'Competidores más fuertes (1 punto o más):', '竞争对手更强（相差 1 分以上）：', 'प्रतिस्पर्धी मज़बूत (1+ अंक):', 'Concurrents plus forts (1 point ou plus) :', 'Wettbewerber stärker (1+ Punkt):'],
  rd_advantage: ['Преимущество компании (от 1 балла):', 'Company advantage (by 1+ point):', 'Ventaja de la empresa (1 punto o más):', '公司优势（相差 1 分以上）：', 'कंपनी का लाभ (1+ अंक):', 'Avantage de l’entreprise (1 point ou plus) :', 'Unternehmensvorteil (1+ Punkt):'],
  rd_parity: ['Паритет:', 'Parity:', 'Paridad:', '持平：', 'समता:', 'Parité :', 'Parität:'],
  rd_confirmed_n: ['Подтверждено источниками: {n} / {total}. Оценка считается подтверждённой только при наличии ссылки на источник.', 'Confirmed by sources: {n} / {total}. A score counts as confirmed only with a source link.', 'Confirmadas por fuentes: {n} / {total}. La puntuación solo se considera confirmada con un enlace a la fuente.', '来源确认数：{n} / {total}。评分仅在提供来源链接时视为已确认。', 'स्रोतों द्वारा पुष्ट: {n} / {total}। स्कोर केवल स्रोत लिंक होने पर पुष्ट माना जाता है।', 'Confirmées par les sources : {n} / {total}. Un score n’est confirmé qu’avec un lien vers la source.', 'Durch Quellen bestätigt: {n} / {total}. Eine Bewertung gilt nur mit Quellenlink als bestätigt.'],
  rd_conclusion: ['Аналитическое заключение', 'Analytical conclusion', 'Conclusión analítica', '分析结论', 'विश्लेषणात्मक निष्कर्ष', 'Conclusion analytique', 'Analytisches Fazit'],
  rd_copy_conclusion: ['Копировать заключение', 'Copy conclusion', 'Copiar conclusión', '复制结论', 'निष्कर्ष कॉपी करें', 'Copier la conclusion', 'Fazit kopieren'],
  rd_csv: ['Скачать CSV', 'Download CSV', 'Descargar CSV', '下载 CSV', 'CSV डाउनलोड करें', 'Télécharger CSV', 'CSV herunterladen'],
  rd_pdf: ['PDF-отчёт (печать)', 'PDF report (print)', 'Informe PDF (imprimir)', 'PDF 报告（打印）', 'PDF रिपोर्ट (प्रिंट)', 'Rapport PDF (impression)', 'PDF-Bericht (Druck)'],
  rd_err_company: ['Укажите название вашей компании.', 'Enter your company name.', 'Indique el nombre de su empresa.', '请填写您的公司名称。', 'अपनी कंपनी का नाम दर्ज करें।', 'Indiquez le nom de votre entreprise.', 'Geben Sie Ihren Firmennamen ein.'],
  rd_err_competitor: ['Добавьте хотя бы одного конкурента.', 'Add at least one competitor.', 'Añada al menos un competidor.', '请至少添加一个竞争对手。', 'कम से कम एक प्रतिस्पर्धी जोड़ें।', 'Ajoutez au moins un concurrent.', 'Fügen Sie mindestens einen Wettbewerber hinzu.'],
  rd_err_names: ['У каждого конкурента должно быть название.', 'Every competitor must have a name.', 'Cada competidor debe tener nombre.', '每个竞争对手都必须有名称。', 'प्रत्येक प्रतिस्पर्धी का नाम होना चाहिए।', 'Chaque concurrent doit avoir un nom.', 'Jeder Wettbewerber braucht einen Namen.'],
  rd_save_first: ['Сначала сформируйте анализ', 'Generate the analysis first', 'Primero genere el análisis', '请先生成分析', 'पहले विश्लेषण बनाएँ', 'Générez d’abord l’analyse', 'Zuerst die Analyse erstellen'],
  rd_need_login_save: ['Сохранение в облаке доступно после входа. Откройте «Войти» в правом верхнем углу.', 'Cloud saving is available after sign-in. Use "Sign in" in the top right corner.', 'Guardar en la nube está disponible tras iniciar sesión. Use «Iniciar sesión» en la esquina superior derecha.', '登录后可将数据保存到云端。请使用右上角的「登录」。', 'साइन इन के बाद क्लाउड सहेजना उपलब्ध है। ऊपरी दाएं कोने में «साइन इन» खोलें।', 'L’enregistrement dans le cloud est disponible après connexion. Utilisez « Se connecter » en haut à droite.', 'Cloud-Speichern ist nach Anmeldung verfügbar. Verwenden Sie „Anmelden“ oben rechts.'],
  rd_save_err: ['Не удалось сохранить исследование. Попробуйте ещё раз.', 'Could not save the study. Please try again.', 'No se pudo guardar el estudio. Inténtelo de nuevo.', '研究保存失败。请重试。', 'अध्ययन सहेजा नहीं जा सका। पुनः प्रयास करें।', 'Impossible d’enregistrer l’étude. Réessayez.', 'Studie konnte nicht gespeichert werden. Bitte erneut versuchen.'],
  rd_saved: ['Исследование сохранено в библиотеку.', 'The study has been saved to the library.', 'El estudio se ha guardado en la biblioteca.', '研究已保存到资料库。', 'अध्ययन लाइब्रेरी में सहेजा गया।', 'L’étude a été enregistrée dans la bibliothèque.', 'Die Studie wurde in der Bibliothek gespeichert.'],
  rd_delete: ['Удалить', 'Remove', 'Eliminar', '移除', 'हटाएँ', 'Retirer', 'Entfernen'],
  rd_loading: ['Загрузка исследования…', 'Loading the study…', 'Cargando el estudio…', '研究加载中…', 'अध्ययन लोड हो रहा है…', 'Chargement de l’étude…', 'Studie wird geladen…'],
  rd_not_found: ['Исследование не найдено или оно принадлежит другому пользователю.', 'The study was not found or belongs to another user.', 'El estudio no se encontró o pertenece a otro usuario.', '研究不存在或属于其他用户。', 'अध्ययन नहीं मिला या यह दूसरे उपयोगकर्ता का है।', 'L’étude est introuvable ou appartient à un autre utilisateur.', 'Die Studie wurde nicht gefunden oder gehört einem anderen Benutzer.'],
  rd_methodology: ['Методика и ограничения индекса', 'Methodology and limitations of the index', 'Metodología y limitaciones del índice', '指数的方法与局限', 'सूचकांक की पद्धति और सीमाएँ', 'Méthodologie et limites de l’indice', 'Methodik und Grenzen des Index'],
  rd_m_1: ['Индекс = сумма (оценка × нормализованный вес), шкала 0–10.', 'Index = sum of (score × normalized weight), scale 0–10.', 'Índice = suma de (puntuación × peso normalizado), escala 0–10.', '指数 = Σ（评分 × 归一化权重），范围 0–10。', 'सूचकांक = Σ (स्कोर × सामान्यीकृत भार), पैमाना 0–10।', 'Indice = somme (score × poids normalisé), échelle 0–10.', 'Index = Summe (Bewertung × normalisiertes Gewicht), Skala 0–10.'],
  rd_m_2: ['Ценовая привлекательность: 10 — самая выгодная цена для клиента при сопоставимом предложении, 1 — заметно дороже. Это не абсолютный уровень цены.', 'Price attractiveness: 10 — the best price for the client at a comparable offer, 1 — noticeably more expensive. Not an absolute price level.', 'Atractivo de precio: 10 — el mejor precio para el cliente con una oferta comparable, 1 — notablemente más caro. No es un nivel absoluto de precio.', '价格吸引力：10 表示在可比供给下客户价格最优惠，1 表示明显更贵。并非绝对价格水平。', 'मूल्य आकर्षण: 10 — तुलनीय प्रस्ताव पर ग्राहक के लिए सर्वोत्तम मूल्य, 1 — स्पष्ट रूप से महँगा। यह निरपेक्ष मूल्य स्तर नहीं है।', 'Attractivité du prix : 10 — meilleur prix pour le client à offre comparable, 1 — nettement plus cher. Ce n’est pas un niveau de prix absolu.', 'Preisattraktivität: 10 — bester Preis für den Kunden bei vergleichbarem Angebot, 1 — deutlich teurer. Kein absoluter Preispegel.'],
  rd_m_3: ['Преимущество или отставание фиксируется при разнице с лучшим конкурентом не менее 1 балла, меньшая разница считается паритетом.', 'An advantage or lag is recorded when the gap to the best competitor is at least 1 point; a smaller gap counts as parity.', 'La ventaja o el rezago se registran cuando la diferencia con el mejor competidor es de al menos 1 punto; una diferencia menor se considera paridad.', '与最佳竞争对手差距达到 1 分及以上才记为优势或落后；差距小于 1 分视为持平。', 'लाभ या पिछड़ना तब दर्ज होता है जब सर्वश्रेष्ठ प्रतिस्पर्धी से अंतर कम से कम 1 अंक हो; छोटा अंतर समता माना जाता है।', 'Un avantage ou un retard est enregistré lorsque l’écart avec le meilleur concurrent est d’au moins 1 point ; un écart plus faible est une parité.', 'Ein Vorteil oder Rückstand wird erfasst, wenn der Abstand zum besten Wettbewerber mindestens 1 Punkt beträgt; ein geringerer Abstand gilt als Parität.'],
  rd_m_4: ['Оценка считается подтверждённой только при наличии ссылки на источник. Платформа сами ссылки не проверяет.', 'A score counts as confirmed only with a source link. The platform does not verify the links themselves.', 'La puntuación solo se considera confirmada con un enlace a la fuente. La plataforma no verifica los enlaces.', '评分仅在提供来源链接时视为已确认。平台本身不核验链接。', 'स्कोर केवल स्रोत लिंक होने पर पुष्ट माना जाता है। प्लेटफ़ॉर्म स्वयं लिंक सत्यापित नहीं करता।', 'Un score n’est confirmé qu’avec un lien vers la source. La plateforme ne vérifie pas les liens eux-mêmes.', 'Eine Bewertung gilt nur mit Quellenlink als bestätigt. Die Plattform prüft die Links selbst nicht.'],
  rd_m_5: ['Индекс не является рыночным рейтингом и не доказывает успешность компании.', 'The index is not a market rating and does not prove a company’s success.', 'El índice no es una clasificación de mercado y no demuestra el éxito de la empresa.', '指数并非市场评级，也不能证明公司的成功。', 'सूचकांक बाज़ार रेटिंग नहीं है और यह कंपनी की सफलता सिद्ध नहीं करता।', 'L’indice n’est pas un classement de marché et ne prouve pas le succès de l’entreprise.', 'Der Index ist kein Marktrating und beweist keinen Unternehmenserfolg.'],
  rd_axis_price: ['Ценовая привлекательность →', 'Price attractiveness →', 'Atractivo de precio →', '价格吸引力 →', 'मूल्य आकर्षण →', 'Attractivité du prix →', 'Preisattraktivität →'],
  rd_axis_quality: ['Качество →', 'Quality →', 'Calidad →', '质量 →', 'गुणवत्ता →', 'Qualité →', 'Qualität →'],
  rd_chart_aria: ['Радарная диаграмма по 8 показателям', 'Radar chart across 8 metrics', 'Diagrama de radar de 8 métricas', '8 项指标的雷达图', '8 मेट्रिक्स का रडार चार्ट', 'Diagramme radar sur 8 métriques', 'Radar-Diagramm über 8 Metriken'],
  rd_matrix_aria: ['Матрица позиционирования цена — качество', 'Price–quality positioning matrix', 'Matriz de posicionamiento precio–calidad', '价格—质量定位矩阵', 'मूल्य–गुणवत्ता पोज़िशनिंग मैट्रिक्स', 'Matrice de positionnement prix–qualité', 'Preis-Qualität-Positionierungsmatrix'],

  // Radar metrics: label / short / hint / action per metric
  m_price: ['Цена', 'Price', 'Precio', '价格', 'कीमत', 'Prix', 'Preis'],
  ms_price: ['Цена', 'Price', 'Precio', '价格', 'कीमत', 'Prix', 'Preis'],
  mh_price: ['Ценовая привлекательность для клиента: 10 — самая выгодная цена при сопоставимом предложении, 1 — заметно дороже сопоставимых вариантов', 'Price attractiveness for the client: 10 — the best price at a comparable offer, 1 — noticeably more expensive than comparable options', 'Atractivo de precio para el cliente: 10 — el mejor precio con una oferta comparable, 1 — notablemente más caro que opciones comparables', '对客户的价格吸引力：10 — 在可比供给下价格最优惠，1 — 明显贵于可比选项', 'ग्राहक के लिए मूल्य आकर्षण: 10 — तुलनीय प्रस्ताव पर सर्वोत्तम मूल्य, 1 — तुलनीय विकल्पों से स्पष्ट रूप से महँगा', 'Attractivité du prix pour le client : 10 — meilleur prix à offre comparable, 1 — nettement plus cher que des options comparables', 'Preisattraktivität für den Kunden: 10 — bester Preis bei vergleichbarem Angebot, 1 — deutlich teurer als vergleichbare Optionen'],
  ma_price: ['пересмотр ценовой политики или более ясное ценностное предложение', 'a price policy revision or a clearer value proposition', 'revisión de la política de precios o una propuesta de valor más clara', '调整价格策略或提出更清晰的价值主张', 'मूल्य नीति का पुनर्विचार या अधिक स्पष्ट मूल्य प्रस्ताव', 'une révision de la politique de prix ou une proposition de valeur plus claire', 'Überarbeitung der Preispolitik oder ein klareres Wertversprechen'],
  m_quality: ['Качество', 'Quality', 'Calidad', '质量', 'गुणवत्ता', 'Qualité', 'Qualität'],
  ms_quality: ['Качество', 'Quality', 'Calidad', '质量', 'गुणवत्ता', 'Qualité', 'Qualität'],
  mh_quality: ['Субъективная оценка качества предложения', 'Subjective assessment of offer quality', 'Valoración subjetiva de la calidad de la oferta', '对供给质量的主观评价', 'पेशकश की गुणवत्ता का व्यक्तिपरक मूल्यांकन', 'Évaluation subjective de la qualité de l’offre', 'Subjektive Einschätzung der Angebotsqualität'],
  ma_quality: ['работа над качеством продукта и стабильностью результата', 'improving product quality and consistency', 'trabajar en la calidad del producto y la estabilidad del resultado', '提升产品质量与结果的稳定性', 'उत्पाद की गुणवत्ता और परिणाम की स्थिरता पर काम', 'travailler la qualité du produit et la stabilité du résultat', 'Arbeit an Produktqualität und Ergebnisstabilität'],
  m_assort: ['Ассортимент', 'Assortment', 'Surtido', '品类', 'असॉर्टमेंट', 'Assortiment', 'Sortiment'],
  ms_assort: ['Ассорт.', 'Assort.', 'Surtido', '品类', 'असॉर्ट.', 'Assort.', 'Sort.'],
  mh_assort: ['Ширина продуктовой линейки', 'Breadth of the product line', 'Amplitud de la línea de productos', '产品线的宽度', 'उत्पाद लाइन की विस्तृति', 'Largeur de la gamme de produits', 'Breite des Produktsortiments'],
  ma_assort: ['уточнение или расширение ассортимента', 'refining or expanding the assortment', 'refinar o ampliar el surtido', '调整或扩充品类', 'असॉर्टमेंट को परिष्कृत या विस्तारित करना', 'affiner ou élargir l’assortiment', 'Sortiment verfeinern oder erweitern'],
  m_service: ['Сервис', 'Service', 'Servicio', '服务', 'सेवा', 'Service', 'Service'],
  ms_service: ['Сервис', 'Service', 'Servicio', '服务', 'सेवा', 'Service', 'Service'],
  mh_service: ['Удобство обслуживания клиентов', 'Convenience of customer service', 'Comodidad de la atención al cliente', '客户服务的便利性', 'ग्राहक सेवा की सुविधा', 'Commodité du service client', 'Komfort des Kundenservice'],
  ma_service: ['улучшение клиентского сервиса', 'improving customer service', 'mejorar la atención al cliente', '改进客户服务', 'ग्राहक सेवा में सुधार', 'améliorer le service client', 'Kundenservice verbessern'],
  m_rep: ['Репутация', 'Reputation', 'Reputación', '声誉', 'प्रतिष्ठा', 'Réputation', 'Reputation'],
  ms_rep: ['Репут.', 'Reput.', 'Reputación', '声誉', 'प्रतिष्ठा', 'Réput.', 'Reput.'],
  mh_rep: ['Отзывы и доверие аудитории', 'Reviews and audience trust', 'Reseñas y confianza de la audiencia', '评价与受众信任', 'समीक्षाएँ और दर्शकों का भरोसा', 'Avis et confiance du public', 'Bewertungen und Vertrauen des Publikums'],
  ma_rep: ['работа с отзывами и доверием аудитории', 'working on reviews and audience trust', 'trabajar reseñas y la confianza del público', '经营评价与受众信任', 'समीक्षाओं और दर्शकों के भरोसे पर काम', 'travailler les avis et la confiance du public', 'Arbeit an Bewertungen und Publikumsvertrauen'],
  m_digital: ['Цифровое присутствие', 'Digital presence', 'Presencia digital', '数字化存在', 'डिजिटल उपस्थिति', 'Présence numérique', 'Digitale Präsenz'],
  ms_digital: ['Цифровое', 'Digital', 'Digital', '数字化', 'डिजिटल', 'Numérique', 'Digital'],
  mh_digital: ['Сайт, социальные сети, онлайн-коммуникации', 'Website, social media, online communications', 'Sitio web, redes sociales, comunicaciones en línea', '网站、社交媒体、在线沟通', 'वेबसाइट, सोशल मीडिया, ऑनलाइन संचार', 'Site web, réseaux sociaux, communications en ligne', 'Website, soziale Medien, Online-Kommunikation'],
  ma_digital: ['усиление онлайн-коммуникаций', 'strengthening online communications', 'reforzar las comunicaciones en línea', '加强在线沟通', 'ऑनलाइन संचार को मज़बूत करना', 'renforcer les communications en ligne', 'Stärkung der Online-Kommunikation'],
  m_mkt: ['Маркетинг', 'Marketing', 'Márketing', '营销', 'मार्केटिंग', 'Marketing', 'Marketing'],
  ms_mkt: ['Маркетинг', 'Marketing', 'Márketing', '营销', 'मार्केटिंग', 'Marketing', 'Marketing'],
  mh_mkt: ['Продвижение и узнаваемость', 'Promotion and brand awareness', 'Promoción y notoriedad de la marca', '推广与品牌知名度', 'प्रचार और ब्रांड जागरूकता', 'Promotion et notoriété de la marque', 'Werbung und Markenbekanntheit'],
  ma_mkt: ['развитие продвижения и узнаваемости', 'developing promotion and awareness', 'desarrollar la promoción y la notoriedad', '发展推广与知名度', 'प्रचार और जागरूकता विकसित करना', 'développer la promotion et la notoriété', 'Ausbau von Werbung und Bekanntheit'],
  m_uniq: ['Уникальность', 'Uniqueness', 'Unicidad', '独特性', 'अद्वितीयता', 'Unicité', 'Einzigartigkeit'],
  ms_uniq: ['Уник.', 'Uniq.', 'Único', '独特性', 'अद्वितीय', 'Unicité', 'Einzig.'],
  mh_uniq: ['Отличительные преимущества компании', 'The company’s distinctive advantages', 'Ventajas distintivas de la empresa', '公司的差异化优势', 'कंपनी के विशिष्ट लाभ', 'Avantages distinctifs de l’entreprise', 'Die Alleinstellungsmerkmale des Unternehmens'],
  ma_uniq: ['формулировка и усиление отличительных преимуществ', 'articulating and strengthening distinctive advantages', 'articular y reforzar las ventajas distintivas', '凝练并强化差异化优势', 'विशिष्ट लाभों को स्पष्ट और मज़बूत करना', 'formuler et renforcer les avantages distinctifs', 'Alleinstellungsmerkmale formulieren und stärken'],

  // Home page
  hm_tagline: ['Данные, которые превращаются в решения.', 'Data that turns into decisions.', 'Datos que se convierten en decisiones.', '化数据为决策。', 'डेटा जो निर्णयों में बदलता है।', 'Des données qui deviennent des décisions.', 'Daten, die zu Entscheidungen werden.'],
  hm_intro: ['Аналитические инструменты для бизнеса. Исследуйте рынок, сравнивайте конкурентов, находите точки роста и принимайте решения на основе структурированной информации.', 'Business analytics tools. Explore the market, compare competitors, find growth points and make decisions based on structured information.', 'Herramientas analíticas para empresas. Explore el mercado, compare competidores, encuentre puntos de crecimiento y tome decisiones basadas en información estructurada.', '面向企业的分析工具。研究市场、比较竞争对手、发现增长点，并基于结构化信息做出决策。', 'व्यवसाय के लिए विश्लेषणात्मक उपकरण। बाज़ार का अन्वेषण करें, प्रतिस्पर्धियों की तुलना करें, वृद्धि के बिंदु खोजें और संरचित जानकारी के आधार पर निर्णय लें।', 'Outils analytiques pour les entreprises. Explorez le marché, comparez les concurrents, trouvez des leviers de croissance et décidez sur la base d’informations structurées.', 'Analyse-Tools für Unternehmen. Erkunden Sie den Markt, vergleichen Sie Wettbewerber, finden Sie Wachstumspunkte und treffen Sie Entscheidungen auf Basis strukturierter Informationen.'],
  hm_start: ['Начать анализ', 'Start analysis', 'Iniciar análisis', '开始分析', 'विश्लेषण शुरू करें', 'Commencer l’analyse', 'Analyse starten'],
  hm_demo: ['Посмотреть демо', 'View demo', 'Ver demo', '查看演示', 'डेमो देखें', 'Voir la démo', 'Demo ansehen'],
  hm_example: ['Пример анализа', 'Analysis example', 'Ejemplo de análisis', '分析示例', 'विश्लेषण उदाहरण', 'Exemple d’analyse', 'Analysebeispiel'],
  hm_demo_data: ['Демо-данные', 'Demo data', 'Datos de demostración', '演示数据', 'डेमो डेटा', 'Données de démo', 'Demodaten'],
  hm_demo_note: ['Компании вымышлены. Индексы: {n}.', 'The companies are fictional. Indexes: {n}.', 'Las empresas son ficticias. Índices: {n}.', '公司为虚构。指数：{n}。', 'कंपनियाँ काल्पनिक हैं। सूचकांक: {n}।', 'Les entreprises sont fictives. Indices : {n}.', 'Die Unternehmen sind fiktiv. Indizes: {n}.'],
  hm_can_do: ['Что позволяет делать High Analytics', 'What High Analytics can do', 'Qué permite hacer High Analytics', 'High Analytics 的功能', 'High Analytics क्या कर सकता है', 'Ce que permet High Analytics', 'Was High Analytics kann'],
  hm_can_1: ['Анализировать конкурентную среду', 'Analyze the competitive environment', 'Analizar el entorno competitivo', '分析竞争环境', 'प्रतिस्पर्धी वातावरण का विश्लेषण', 'Analyser l’environnement concurrentiel', 'Das Wettbewerbsumfeld analysieren'],
  hm_can_2: ['Сравнивать компании по ключевым показателям', 'Compare companies by key metrics', 'Comparar empresas por métricas clave', '按关键指标比较公司', 'प्रमुख मेट्रिक्स द्वारा कंपनियों की तुलना', 'Comparer des entreprises sur des métriques clés', 'Unternehmen anhand wichtiger Metriken vergleichen'],
  hm_can_3: ['Оценивать собственное позиционирование', 'Assess your own positioning', 'Evaluar su propio posicionamiento', '评估自身定位', 'अपनी पोज़िशनिंग का मूल्यांकन', 'Évaluer son propre positionnement', 'Die eigene Positionierung bewerten'],
  hm_can_4: ['Выявлять преимущества, слабые места и точки роста', 'Identify strengths, weak spots and growth points', 'Identificar fortalezas, puntos débiles y de crecimiento', '识别优势、薄弱环节和增长点', 'शक्तियाँ, कमज़ोरियाँ और वृद्धि बिंदु पहचानें', 'Identifier forces, faiblesses et leviers de croissance', 'Stärken, Schwächen und Wachstumspunkte erkennen'],
  hm_can_5: ['Получать структурированные выводы', 'Get structured conclusions', 'Obtener conclusiones estructuradas', '获得结构化结论', 'संरचित निष्कर्ष प्राप्त करें', 'Obtenir des conclusions structurées', 'Strukturierte Schlussfolgerungen erhalten'],
  hm_why: ['Почему это удобно', 'Why it is convenient', 'Por qué es práctico', '为什么方便', 'यह आसान क्यों है', 'Pourquoi c’est pratique', 'Warum es praktisch ist'],
  hm_why_1: ['Интерактивный формат и понятная визуализация', 'Interactive format and clear visualization', 'Formato interactivo y visualización clara', '交互形式与清晰可视化', 'इंटरैक्टिव प्रारूप और स्पष्ट विज़ुअलाइज़ेशन', 'Format interactif et visualisation claire', 'Interaktives Format und klare Visualisierung'],
  hm_why_2: ['Самостоятельная работа без аналитика', 'Independent work without an analyst', 'Trabajo autónomo sin analista', '无需分析师即可独立操作', 'विश्लेषक के बिना स्वतंत्र कार्य', 'Travail autonome sans analyste', 'Arbeiten ohne Analysten'],
  hm_why_3: ['Экономия времени на первичном анализе', 'Time savings on initial analysis', 'Ahorro de tiempo en el análisis inicial', '节省初步分析时间', 'प्रारंभिक विश्लेषण में समय की बचत', 'Gain de temps sur l’analyse initiale', 'Zeitersparnis bei der ersten Analyse'],
  hm_why_4: ['Сохранение результатов в облако, экспорт в CSV и PDF', 'Cloud saving of results, export to CSV and PDF', 'Guardado de resultados en la nube, exportación a CSV y PDF', '结果保存到云端，可导出 CSV 和 PDF', 'परिणाम क्लाउड में सहेजना, CSV और PDF निर्यात', 'Enregistrement des résultats dans le cloud, export CSV et PDF', 'Ergebnisse in der Cloud speichern, Export als CSV und PDF'],
  hm_radar_desc: ['Сравнительная модель по 8 показателям с настраиваемыми весами.', 'A comparative model across 8 metrics with adjustable weights.', 'Modelo comparativo de 8 métricas con pesos ajustables.', '基于 8 项指标、权重可调的比较模型。', 'अनुकूलन योग्य भार के साथ 8 मेट्रिक्स का तुलनात्मक मॉडल।', 'Modèle comparatif sur 8 métriques à pondérations ajustables.', 'Vergleichsmodell über 8 Metriken mit anpassbaren Gewichten.'],
  hm_geo_desc: ['Карта объектов, кластеры, фильтры, импорт и экспорт данных.', 'Object map, clusters, filters, data import and export.', 'Mapa de objetos, clústeres, filtros, importación y exportación de datos.', '对象地图、聚类、筛选、数据导入导出。', 'ऑब्जेक्ट मानचित्र, क्लस्टर, फ़िल्टर, डेटा आयात और निर्यात।', 'Carte d’objets, clusters, filtres, import et export de données.', 'Objektkarte, Cluster, Filter, Datenimport und -export.'],
  hm_dir_desc: ['Каталог организаций с источниками и статусами проверки.', 'A directory of organizations with sources and verification statuses.', 'Directorio de organizaciones con fuentes y estados de verificación.', '带来源与核查状态的组织目录。', 'स्रोतों और सत्यापन स्थितियों के साथ संगठन निर्देशिका।', 'Annuaire d’organisations avec sources et statuts de vérification.', 'Organisationsverzeichnis mit Quellen und Prüfstatus.'],
  hm_cta: ['Начните с анализа собственного рынка', 'Start by analyzing your own market', 'Comience por analizar su propio mercado', '从分析您自己的市场开始', 'अपने ही बाज़ार के विश्लेषण से शुरू करें', 'Commencez par analyser votre propre marché', 'Beginnen Sie mit der Analyse Ihres eigenen Marktes'],

  // How it works
  hp_s1_t: ['1. Вы вводите данные', '1. You enter the data', '1. Usted introduce los datos', '1. 您输入数据', '1. आप डेटा दर्ज करते हैं', '1. Vous saisissez les données', '1. Sie geben die Daten ein'],
  hp_s1_d: ['Название, сфера, город, до 5 конкурентов и ваши оценки от 1 до 10.', 'Name, sector, city, up to 5 competitors and your scores from 1 to 10.', 'Nombre, sector, ciudad, hasta 5 competidores y sus puntuaciones de 1 a 10.', '名称、行业、城市、最多 5 个竞争对手以及您的 1–10 分评分。', 'नाम, क्षेत्र, शहर, 5 तक प्रतिस्पर्धी और आपके 1 से 10 तक स्कोर।', 'Nom, secteur, ville, jusqu’à 5 concurrents et vos scores de 1 à 10.', 'Name, Branche, Stadt, bis zu 5 Wettbewerber und Ihre Bewertungen von 1 bis 10.'],
  hp_s2_t: ['2. Вы задаёте веса', '2. You set the weights', '2. Usted define los pesos', '2. 您设置权重', '2. आप भार सेट करते हैं', '2. Vous définissez les poids', '2. Sie legen die Gewichte fest'],
  hp_s2_d: ['Показатели можно сделать важнее или менее важными. Сумма весов автоматически приводится к 100%.', 'Metrics can be made more or less important. The sum of weights is automatically normalized to 100%.', 'Las métricas pueden tener más o menos importancia. La suma de los pesos se normaliza automáticamente al 100%.', '可将指标设为更重要或更不重要。权重总和自动归一化为 100%。', 'मेट्रिक्स को अधिक या कम महत्वपूर्ण बनाया जा सकता है। भारों का योग स्वतः 100% पर सामान्य हो जाता है।', 'Les métriques peuvent être plus ou moins importantes. La somme des poids est automatiquement ramenée à 100 %.', 'Metriken können wichtiger oder weniger wichtig gewichtet werden. Die Gewichtssumme wird automatisch auf 100 % normalisiert.'],
  hp_s3_t: ['3. Платформа считает', '3. The platform calculates', '3. La plataforma calcula', '3. 平台计算', '3. प्लेटफ़ॉर्म गणना करता है', '3. La plateforme calcule', '3. Die Plattform rechnet'],
  hp_s3_d: ['Индекс = сумма (оценка × вес). Строятся таблица, радар, рейтинг и матрица «цена и качество».', 'Index = sum of (score × weight). A table, radar, ranking and a price–quality matrix are built.', 'Índice = suma (puntuación × peso). Se generan tabla, radar, ranking y matriz precio–calidad.', '指数 = Σ（评分 × 权重）。生成对比表、雷达图、排名和价格—质量矩阵。', 'सूचकांक = Σ (स्कोर × भार)। तालिका, रडार, रैंकिंग और मूल्य–गुणवत्ता मैट्रिक्स बनते हैं।', 'Indice = somme (score × poids). Tableau, radar, classement et matrice prix-qualité sont générés.', 'Index = Summe (Bewertung × Gewicht). Tabelle, Radar, Ranking und Preis-Qualität-Matrix werden erstellt.'],
  hp_s4_t: ['4. Вы получаете выводы', '4. You get conclusions', '4. Usted obtiene conclusiones', '4. 您获得结论', '4. आप निष्कर्ष प्राप्त करते हैं', '4. Vous obtenez des conclusions', '4. Sie erhalten Schlussfolgerungen'],
  hp_s4_d: ['Текст заключения формируется из ваших значений и меняется вместе с ними.', 'The conclusion text is generated from your values and changes with them.', 'El texto de la conclusión se genera a partir de sus valores y cambia con ellos.', '结论文本由您的数值生成，并随之变化。', 'निष्कर्ष का पाठ आपके मानों से बनता है और उनके साथ बदलता है।', 'Le texte de la conclusion est généré à partir de vos valeurs et évolue avec elles.', 'Der Fazit-Text wird aus Ihren Werten erzeugt und ändert sich mit ihnen.'],
  hp_limits_t: ['Ограничения', 'Limitations', 'Limitaciones', '局限性', 'सीमाएँ', 'Limitations', 'Einschränkungen'],
  hp_limits_d1: ['Платформа не собирает данные о рынке сама и не мониторит конкурентов в интернете автоматически. Индекс отражает только введённые вами субъективные оценки и не является рыночным рейтингом. Подключение открытых источников выполняется постепенно, статусы видны на странице', 'The platform does not collect market data itself and does not automatically monitor competitors online. The index reflects only your subjective assessments and is not a market rating. Open sources are connected gradually; statuses are visible on the page', 'La plataforma no recopila datos del mercado por sí misma ni supervisa a los competidores automáticamente. El índice refleja solo sus valoraciones subjetivas y no es una clasificación de mercado. Las fuentes abiertas se conectan gradualmente; los estados se ven en la página', '平台不会自行收集市场数据，也不会自动监视互联网上的竞争对手。指数仅反映您输入的主观评分，并非市场评级。开放数据源逐步接入，状态可在页面查看：', 'प्लेटफ़ॉर्म स्वयं बाज़ार डेटा एकत्र नहीं करता और इंटरनेट पर प्रतिस्पर्धियों की स्वतः निगरानी नहीं करता। सूचकांक केवल आपके व्यक्तिपरक मूल्यांकन को दर्शाता है और बाज़ार रेटिंग नहीं है। खुले स्रोत क्रमिक रूप से जुड़ते हैं; स्थितियाँ पृष्ठ पर दिखाई देती हैं:', 'La plateforme ne collecte pas elle-même de données de marché et ne surveille pas automatiquement les concurrents en ligne. L’indice reflète uniquement vos évaluations subjectives et n’est pas un classement de marché. Les sources ouvertes sont connectées progressivement ; les statuts sont visibles sur la page', 'Die Plattform erhebt selbst keine Marktdaten und überwacht Wettbewerber nicht automatisch im Internet. Der Index spiegelt nur Ihre subjektiven Bewertungen wider und ist kein Marktrating. Offene Quellen werden schrittweise angebunden; Statusanzeigen auf der Seite'],
  hp_limits_d2: ['.', '.', '.', '。', '।', '.', '.'],

  // About
  ab_text: ['High Analytics создаёт аналитические инструменты, которые помогают предпринимателям быстрее понять своё положение на рынке и обоснованнее принимать решения. Сейчас доступны Market Radar, Business GeoRadar и Business Directory; следующие модули — Procurement Radar, Partnership Radar, Counterparty Radar и Risk Intelligence — находятся в разработке и помечены соответствующе.', 'High Analytics builds analytical tools that help entrepreneurs understand their market position faster and make better-grounded decisions. Available now: Market Radar, Business GeoRadar and Business Directory; the next modules — Procurement Radar, Partnership Radar, Counterparty Radar and Risk Intelligence — are in development and labeled accordingly.', 'High Analytics crea herramientas analíticas que ayudan a los empresarios a comprender más rápido su posición en el mercado y a tomar decisiones mejor fundamentadas. Disponibles ahora: Market Radar, Business GeoRadar y Business Directory; los próximos módulos — Procurement Radar, Partnership Radar, Counterparty Radar y Risk Intelligence — están en desarrollo y marcados como tales.', 'High Analytics 打造分析工具，帮助创业者更快了解自身市场地位、做出更有依据的决策。现已提供 Market Radar、Business GeoRadar 和 Business Directory；后续模块 Procurement Radar、Partnership Radar、Counterparty Radar 和 Risk Intelligence 正在开发中并有相应标识。', 'High Analytics ऐसे विश्लेषणात्मक उपकरण बनाता है जो उद्यमियों को बाज़ार में अपनी स्थिति जल्दी समझने और अधिक आधारित निर्णय लेने में मदद करते हैं। अभी उपलब्ध: Market Radar, Business GeoRadar और Business Directory; अगले मॉड्यूल — Procurement Radar, Partnership Radar, Counterparty Radar और Risk Intelligence — विकासाधीन हैं और तदनुसार चिह्नित हैं।', 'High Analytics crée des outils analytiques qui aident les entrepreneurs à comprendre plus vite leur position sur le marché et à prendre des décisions mieux fondées. Disponibles : Market Radar, Business GeoRadar et Business Directory ; les prochains modules — Procurement Radar, Partnership Radar, Counterparty Radar et Risk Intelligence — sont en développement et signalés comme tels.', 'High Analytics entwickelt Analyse-Tools, die Unternehmern helfen, ihre Marktposition schneller zu verstehen und fundiertere Entscheidungen zu treffen. Verfügbaar: Market Radar, Business GeoRadar und Business Directory; die nächsten Module — Procurement Radar, Partnership Radar, Counterparty Radar und Risk Intelligence — sind in Entwicklung und entsprechend gekennzeichnet.'],

  // Privacy
  pv_1: ['Платформа High Analytics обрабатывает минимально необходимый объём данных: адрес электронной почты и имя при регистрации, содержимое созданных вами исследований и объектов, а также текст заявок из контактной формы.', 'High Analytics processes the minimum necessary data: email address and name at registration, the content of studies and objects you create, and the text of contact-form submissions.', 'High Analytics procesa el mínimo de datos necesario: correo y nombre en el registro, el contenido de sus estudios y objetos, y el texto de las solicitudes del formulario de contacto.', 'High Analytics 仅处理最少必要数据：注册时的邮箱和姓名、您创建的研究和对象内容，以及联系表单的文本。', 'High Analytics न्यूनतम आवश्यक डेटा संसाधित करता है: पंजीकरण पर ईमेल और नाम, आपके बनाए अध्ययनों और ऑब्जेक्ट की सामग्री, और संपर्क फ़ॉर्म के संदेश।', 'High Analytics traite le minimum de données nécessaire : e-mail et nom à l’inscription, contenu de vos études et objets, texte des demandes du formulaire de contact.', 'High Analytics verarbeitet nur die mindestens erforderlichen Daten: E-Mail und Name bei der Registrierung, Inhalte Ihrer Studien und Objekte sowie den Text von Kontaktformular-Anfragen.'],
  pv_2: ['Данные аккаунта и исследования хранятся в базе данных Supabase (PostgreSQL) с включённым разграничением доступа: вы видите только собственные закрытые исследования и объекты. Публичные объекты GeoRadar видны другим посетителям.', 'Account data and studies are stored in a Supabase (PostgreSQL) database with access control enabled: you see only your own private studies and objects. Public GeoRadar objects are visible to other visitors.', 'Los datos de la cuenta y los estudios se guardan en una base de datos Supabase (PostgreSQL) con control de acceso: usted solo ve sus estudios y objetos privados. Los objetos públicos del GeoRadar son visibles para otros visitantes.', '账户数据和研究存储在启用了访问控制的 Supabase (PostgreSQL) 数据库中：您只能看到自己的私人研究和对象。公开的 GeoRadar 对象对其他访客可见。', 'खाता डेटा और अध्ययन एक्सेस नियंत्रण सहित Supabase (PostgreSQL) डेटाबेस में संग्रहीत होते हैं: आप केवल अपने निजी अध्ययन और ऑब्जेक्ट देखते हैं। सार्वजनिक GeoRadar ऑब्जेक्ट अन्य आगंतुकों को दिखाई देते हैं।', 'Les données du compte et les études sont stockées dans une base Supabase (PostgreSQL) avec contrôle d’accès : vous ne voyez que vos études et objets privés. Les objets publics du GeoRadar sont visibles par les autres visiteurs.', 'Kontodaten und Studien werden in einer Supabase (PostgreSQL)-Datenbank mit Zugriffssteuerung gespeichert: Sie sehen nur Ihre eigenen privaten Studien und Objekte. Öffentliche GeoRadar-Objekte sind für andere Besucher sichtbar.'],
  pv_3: ['Платформа не продаёт и не передаёт персональные данные третьим лицам. Данные из внешних открытых источников используются только в аналитических целях с указанием первоисточника.', 'The platform does not sell or transfer personal data to third parties. Data from external open sources is used for analytical purposes only, with the original source cited.', 'La plataforma no vende ni transfiere datos personales a terceros. Los datos de fuentes abiertas externas se usan solo con fines analíticos, citando la fuente original.', '平台不出售、不向第三方转让个人数据。外部开放来源的数据仅用于分析目的，并注明原始来源。', 'प्लेटफ़ॉर्म व्यक्तिगत डेटा तीसरे पक्षों को नहीं बेचता या स्थानांतरित नहीं करता। बाहरी खुले स्रोतों का डेटा केवल विश्लेषणात्मक उद्देश्यों के लिए, मूल स्रोत के उल्लेख के साथ उपयोग किया जाता है।', 'La plateforme ne vend ni ne transmet de données personnelles à des tiers. Les données des sources ouvertes externes ne sont utilisées qu’à des fins analytiques, avec la source d’origine citée.', 'Die Plattform verkauft oder überträgt keine personenbezogenen Daten an Dritte. Daten aus externen offenen Quellen werden nur zu Analysezwecken mit Angabe der Originalquelle verwendet.'],
  pv_4: ['Вы можете удалить свои исследования и объекты в личном кабинете. Для полного удаления аккаунта напишите через контактную форму.', 'You can delete your studies and objects in your account area. To fully delete your account, write to us via the contact form.', 'Puede eliminar sus estudios y objetos en su área personal. Para eliminar completamente la cuenta, escríbanos mediante el formulario de contacto.', '您可在个人中心删除自己的研究和对象。如需彻底删除账户，请通过联系表单告知。', 'आप अपने कैबिनेट में अध्ययन और ऑब्जेक्ट हटा सकते हैं। खाता पूर्णतः हटाने के लिए संपर्क फ़ॉर्म के माध्यम से लिखें।', 'Vous pouvez supprimer vos études et objets dans votre espace personnel. Pour supprimer entièrement le compte, écrivez-nous via le formulaire de contact.', 'Sie können Ihre Studien und Objekte in Ihrem Kontobereich löschen. Zur vollständigen Löschung des Kontos schreiben Sie uns über das Kontaktformular.'],

  // Terms
  tm_1: ['High Analytics — аналитический инструмент. Результаты расчётов основаны на введённых пользователем оценках и данных из открытых источников с сохранением первоисточника. Индексы и выводы не являются рыночным исследованием, юридическим заключением или гарантией коммерческого результата.', 'High Analytics is an analytical tool. Calculation results are based on user-entered assessments and data from open sources with the original source preserved. Indexes and conclusions are not market research, legal advice or a guarantee of commercial results.', 'High Analytics es una herramienta analítica. Los resultados se basan en valoraciones introducidas por el usuario y en datos de fuentes abiertas conservando la fuente original. Los índices y conclusiones no son un estudio de mercado, ni asesoramiento jurídico, ni garantía de resultados comerciales.', 'High Analytics 是分析工具。计算结果基于用户输入的评分和保留原始来源的开放数据。指数和结论不构成市场研究、法律意见或商业结果的保证。', 'High Analytics एक विश्लेषणात्मक उपकरण है। गणना के परिणाम उपयोगकर्ता द्वारा दर्ज मूल्यांकनों और मूल स्रोत सहित खुले स्रोतों के डेटा पर आधारित हैं। सूचकांक और निष्कर्ष बाज़ार अनुसंधान, कानूनी सलाह या व्यावसायिक परिणाम की गारंटी नहीं हैं।', 'High Analytics est un outil analytique. Les résultats des calculs reposent sur les évaluations saisies par l’utilisateur et les données de sources ouvertes avec conservation de la source d’origine. Les indices et conclusions ne constituent pas une étude de marché, un avis juridique ni une garantie de résultat commercial.', 'High Analytics ist ein Analyse-Tool. Die Berechnungsergebnisse basieren auf vom Nutzer eingegebenen Bewertungen und Daten aus offenen Quellen mit erhaltener Originalquelle. Indizes und Schlussfolgerungen sind keine Marktforschung, keine Rechtsberatung und keine Garantie kommerzieller Ergebnisse.'],
  tm_2: ['Запрещено размещать недостоверные сведения, персональные данные третьих лиц без правовых оснований, а также использовать платформу для нарушения законодательства, условий открытых источников и прав других пользователей.', 'It is forbidden to post false information, personal data of third parties without a legal basis, or to use the platform to violate legislation, the terms of open sources and the rights of other users.', 'Se prohíbe publicar información falsa, datos personales de terceros sin base legal, así como usar la plataforma para infringir la legislación, las condiciones de las fuentes abiertas y los derechos de otros usuarios.', '禁止发布不实信息、无法律依据的第三方个人数据，以及利用平台违反法律、开放来源条款和其他用户的权利。', 'गलत जानकारी, बिना कानूनी आधार तीसरे पक्षों का व्यक्तिगत डेटा पोस्ट करना, या कानून, खुले स्रोतों की शर्तों और अन्य उपयोगकर्ताओं के अधिकारों का उल्लंघन करने के लिए प्लेटफ़ॉर्म का उपयोग करना निषिद्ध है।', 'Il est interdit de publier des informations inexactes, des données personnelles de tiers sans base légale, ou d’utiliser la plateforme pour enfreindre la législation, les conditions des sources ouvertes et les droits d’autres utilisateurs.', 'Es ist untersagt, falsche Informationen oder personenbezogene Daten Dritter ohne Rechtsgrundlage zu veröffentlichen oder die Plattform zur Verletzung von Gesetzen, Bedingungen offener Quellen und Rechten anderer Nutzer zu verwenden.'],
  tm_3: ['Демонстрационные данные (помечены DEMO) вымышлены и приведены для ознакомления с интерфейсом. Подключение внешних источников выполняется в рамках их условий использования, лицензий и ограничений по частоте запросов.', 'Demo data (marked DEMO) is fictional and provided to familiarize you with the interface. External sources are connected within their terms of use, licenses and rate limits.', 'Los datos de demostración (marcados DEMO) son ficticios y se proporcionan para familiarizarse con la interfaz. Las fuentes externas se conectan dentro de sus términos de uso, licencias y límites de frecuencia.', '演示数据（标记为 DEMO）为虚构，仅用于熟悉界面。外部来源的接入遵循其使用条款、许可和请求频率限制。', 'डेमो डेटा (DEMO चिह्नित) काल्पनिक है और इंटरफ़ेस से परिचित होने के लिए दिया गया है। बाहरी स्रोत उनकी उपयोग शर्तों, लाइसेंस और दर सीमाओं के भीतर जोड़े जाते हैं।', 'Les données de démonstration (marquées DEMO) sont fictives et servent à se familiariser avec l’interface. Les sources externes sont connectées dans le cadre de leurs conditions d’utilisation, licences et limites de fréquence.', 'Demodaten (mit DEMO markiert) sind fiktiv und dienen zur Vertrautmachung mit der Oberfläche. Externe Quellen werden im Rahmen ihrer Nutzungsbedingungen, Lizenzen und Ratenbegrenzungen angebunden.'],
  tm_4: ['Платформа предоставляется «как есть»; владелец не отвечает за косвенные убытки от использования результатов анализа.', 'The platform is provided “as is”; the owner is not liable for indirect losses from the use of analysis results.', 'La plataforma se proporciona «tal cual»; el propietario no responde por pérdidas indirectas derivadas del uso de los resultados del análisis.', '平台按“现状”提供；所有者不对使用分析结果造成的间接损失负责。', 'प्लेटफ़ॉर्म “जैसा है” उपलब्ध है; स्वामी विश्लेषण परिणामों के उपयोग से होने वाले अप्रत्यक्ष नुकसान के लिए उत्तरदायी नहीं है।', 'La plateforme est fournie « telle quelle » ; le propriétaire n’est pas responsable des pertes indirectes liées à l’utilisation des résultats d’analyse.', 'Die Plattform wird „wie besehen“ bereitgestellt; der Inhaber haftet nicht für indirekte Verluste aus der Nutzung der Analyseergebnisse.'],

  // GeoRadar notices
  gw_load_err: ['Не удалось загрузить объекты из базы: ', 'Could not load objects from the database: ', 'No se pudieron cargar los objetos de la base: ', '无法从数据库加载对象：', 'डेटाबेस से ऑब्जेक्ट लोड नहीं हो सके: ', 'Impossible de charger les objets de la base : ', 'Objekte konnten nicht aus der Datenbank geladen werden: '],
  gw_basemap_err: ['Подложка «{p}» не загружается. Выберите другого провайдера.', 'The basemap "{p}" does not load. Choose another provider.', 'El mapa base «{p}» no carga. Elija otro proveedor.', '底图「{p}」无法加载。请选择其他提供商。', 'बेसमैप «{p}» लोड नहीं होता। दूसरा प्रदाता चुनें।', 'Le fond de carte « {p} » ne charge pas. Choisissez un autre fournisseur.', 'Die Basiskarte „{p}“ lädt nicht. Wählen Sie einen anderen Anbieter.'],
  gw_pick_done: ['Точка выбрана. Сохраните форму.', 'The point has been selected. Save the form.', 'Punto seleccionado. Guarde el formulario.', '已选择点。请保存表单。', 'बिंदु चुना गया। फ़ॉर्म सहेजें।', 'Point sélectionné. Enregistrez le formulaire.', 'Punkt ausgewählt. Formular speichern.'],
  gw_need_login_add: ['Добавление объектов в базу доступно после входа.', 'Adding objects to the database is available after sign-in.', 'Añadir objetos a la base está disponible tras iniciar sesión.', '登录后才能将对象添加到数据库。', 'डेटाबेस में ऑब्जेक्ट जोड़ना साइन इन के बाद उपलब्ध है।', 'L’ajout d’objets à la base est disponible après connexion.', 'Das Hinzufügen von Objekten zur Datenbank ist nach Anmeldung möglich.'],
  gw_save_err: ['Не удалось сохранить объект: ', 'Could not save the object: ', 'No se pudo guardar el objeto: ', '对象保存失败：', 'ऑब्जेक्ट सहेजा नहीं जा सका: ', 'Impossible d’enregistrer l’objet : ', 'Objekt konnte nicht gespeichert werden: '],
  gw_unknown_err: ['неизвестная ошибка', 'unknown error', 'error desconocido', '未知错误', 'अज्ञात त्रुटि', 'erreur inconnue', 'unbekannter Fehler'],
  gw_saved: ['Объект сохранён в базу.', 'The object has been saved to the database.', 'El objeto se ha guardado en la base.', '对象已保存到数据库。', 'ऑब्जेक्ट डेटाबेस में सहेजा गया।', 'L’objet a été enregistré dans la base.', 'Das Objekt wurde in der Datenbank gespeichert.'],
  gw_update_err: ['Не удалось обновить объект: ', 'Could not update the object: ', 'No se pudo actualizar el objeto: ', '对象更新失败：', 'ऑब्जेक्ट अपडेट नहीं हो सका: ', 'Impossible de mettre à jour l’objet : ', 'Objekt konnte nicht aktualisiert werden: '],
  gw_file_err: ['Не удалось прочитать файл.', 'Could not read the file.', 'No se pudo leer el archivo.', '无法读取文件。', 'फ़ाइल पढ़ी नहीं जा सकी।', 'Impossible de lire le fichier.', 'Datei konnte nicht gelesen werden.'],
  gw_imported: ['Импортировано объектов: {n}{bad}. Статус: «не проверено».', 'Objects imported: {n}{bad}. Status: "unverified".', 'Objetos importados: {n}{bad}. Estado: "sin verificar".', '已导入对象：{n}{bad}。状态："未核实"。', 'आयातित ऑब्जेक्ट: {n}{bad}। स्थिति: "असत्यापित"।', 'Objets importés : {n}{bad}. Statut : « non vérifié ».', 'Importierte Objekte: {n}{bad}. Status: „ungeprüft“.'],
  gw_skipped: [', пропущено строк: {n}', ', rows skipped: {n}', ', filas omitidas: {n}', '，跳过行数：{n}', ', छोड़ी गई पंक्तियाँ: {n}', ', lignes ignorées : {n}', ', übersprungene Zeilen: {n}'],
  gw_found_noauth: ['Найдено объектов: {n}. Импорт в базу доступен после входа.', 'Objects found: {n}. Import to the database is available after sign-in.', 'Objetos encontrados: {n}. La importación a la base está disponible tras iniciar sesión.', '找到对象：{n}。登录后才能导入数据库。', 'ऑब्जेक्ट मिले: {n}। डेटाबेस में आयात साइन इन के बाद उपलब्ध है।', 'Objets trouvés : {n}. L’importation en base est disponible après connexion.', 'Gefundene Objekte: {n}. Import in die Datenbank ist nach Anmeldung möglich.'],
  gw_none_found: ['Подходящих объектов не найдено.', 'No suitable objects found.', 'No se encontraron objetos adecuados.', '未找到合适对象。', 'कोई उपयुक्त ऑब्जेक्ट नहीं मिला।', 'Aucun objet approprié trouvé.', 'Keine passenden Objekte gefunden.'],
  gw_err_name: ['Укажите название.', 'Enter a name.', 'Indique un nombre.', '请填写名称。', 'नाम दर्ज करें।', 'Indiquez un nom.', 'Namen angeben.'],
  gw_err_coords: ['Укажите корректные координаты (широта −85…85, долгота −180…180).', 'Enter valid coordinates (latitude −85…85, longitude −180…180).', 'Indique coordenadas válidas (latitud −85…85, longitud −180…180).', '请输入有效坐标（纬度 −85…85，经度 −180…180）。', 'मान्य निर्देशांक दर्ज करें (अक्षांश −85…85, देशांतर −180…180)।', 'Saisissez des coordonnées valides (latitude −85…85, longitude −180…180).', 'Gültige Koordinaten eingeben (Breite −85…85, Länge −180…180).'],
  gw_map_aria: ['Карта объектов', 'Object map', 'Mapa de objetos', '对象地图', 'ऑब्जेक्ट मानचित्र', 'Carte des objets', 'Objektkarte'],
  gw_key_ph: ['https://…/{z}/{x}/{y}.png?key=ВАШ_КЛЮЧ', 'https://…/{z}/{x}/{y}.png?key=YOUR_KEY', 'https://…/{z}/{x}/{y}.png?key=SU_CLAVE', 'https://…/{z}/{x}/{y}.png?key=您的密钥', 'https://…/{z}/{x}/{y}.png?key=आपकी_कुंजी', 'https://…/{z}/{x}/{y}.png?key=VOTRE_CLÉ', 'https://…/{z}/{x}/{y}.png?key=IHR_SCHLÜSSEL'],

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
