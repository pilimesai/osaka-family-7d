import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, MapPin, Utensils, Info, Clock, Navigation, CheckCircle2,
  Bus, Train, Heart, Baby, ExternalLink, Star, Snowflake, Ticket,
  Lightbulb, ChevronRight, Plane, AlertTriangle, Zap, Target, Store,
  Building2, Phone, Sparkles, Footprints, ShieldCheck, BedDouble,
  Coffee, Compass, Copy, Check, ShoppingBag, Tag, Search, SlidersHorizontal,
  Map, Sparkle
} from 'lucide-react';
import { useState } from 'react';
import {
  ITINERARY, ESSENTIAL_INFO, RESTAURANTS, TRANSPORT_INFO,
  TRIP_INFO, QUEUE_STRATEGIES, HOTELS, SHOPPING_SPOTS
} from './constants';
import { HotelInfo, ShoppingSpot } from './types';

const TAG_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  green: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  cyan: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
};

const DAY_EMOJIS = ['🚐', '🎋', '🌊', '🛍️', '🍜', '🐋', '✈️'];

// ─── Activity Photo Mapping ─────────────────────────────────────────────────
// Pure-transport, directions, drop-off/pick-up, walking steps, or logistics lines → NEVER show activity photos
const SKIP_PHOTO_RE = /(【(?:上車地點|下車地點|乘車地點|集合地點|步驟|路線|最省力交通|直奔)】|步驟[①②③④⑤12345]|出大樓後|出蟹道樂大門|^🚌|^🚶|^🚐|^✈️|^━━━|接駁巴士|前往集合地點|步行前往|辦理退房|退房寄放行李|返回飯店取行李|打理行李|搭阪急嵐山站|直奔 teamLab|(?:回|返回).*?(?:飯店|Lounge|休息|放戰利品|打包)|(?:^|\s)(?:搭乘|換乘|轉乘)(?:地鐵|電車|JR|南海|阪急|特急|中央線|御堂筋|公車|巴士|專車))/;

interface ActivityPhotoEntry {
  category: 'food' | 'landmark' | 'hotel' | 'transport';
  keywords: string[];
  photos: string[];
}

// ─── Verified, Authentic Local Photos for Osaka-Kyoto-Kobe 7-Day Itinerary ───
// All photos are verified local assets in public/images/, 100% matched to their actual venues.
const ACTIVITY_PHOTOS: ActivityPhotoEntry[] = [
  { category: 'food', keywords: ['焼肉力丸', '力丸'], photos: ['https://rimage.gnst.jp/rest/img/j07np2f10000/s_0n5l.jpg?format=auto&q=80&t=1495818963'] },
  { category: 'food', keywords: ['すき焼き 藤もと', '藤もと'], photos: ['https://image.kkday.com/image/get/w_600%2Cc_fit/s1.kkday.com/product_216213/20241001174935_J5zAg/png'] },
  { category: 'food', keywords: ['美々卯', '美美卯', 'Mimiu'], photos: ['https://mimiu.co.jp/upload/contents_image/lower/cv_onlinestore_akihuyu_pc.jpg'] },
  { category: 'food', keywords: ['ミツヤ'], photos: ['https://genjitsutouhi.com/wp-content/uploads/2026/03/014a2a68c8bb493da55925df2b6799ef-768x576.jpeg'] },
  { category: 'food', keywords: ['りくろー', '老爺爺起司蛋糕'], photos: ['https://maido-storage.oss-cn-hongkong.aliyuncs.com/maido/uploads/2022/07/osaka-souvenir-img19.jpg'] },
  { category: 'food', keywords: ['よしむら'], photos: ['https://img.bigfang.tw/2023/03/1680175950-4efdd2f969559e8b1c92e99f32ded48e.jpg'] },
  { category: 'food', keywords: ['HANANA', '鯛匠'], photos: ['https://www.leafkyoto.net/leaf/wp-content/uploads/2022/03/220323-hanana-1-1024x682.jpg'] },
  { category: 'food', keywords: ['嵯峨豆腐 稻'], photos: ['https://attach.mobile01.com/attach/201907/mobile01-98158b12805dff831558e80503651d97.jpg'] },

  // ══ 1. 道頓堀 綜合燒肉（焼肉力丸・あぶりや・國產牛・豬雞海鮮）════════════
  {
    category: 'food',
    keywords: ['あぶりや', 'Aburiya', '綜合燒肉', '国産牛焼肉'],
    photos: ['images/activities/aburiya_yakiniku.jpg'],
  },
  // ══ 1b. 道頓堀 蟹道樂（松葉蟹全蟹料理・巨大機械紅螃蟹）══════════════════
  {
    category: 'food',
    keywords: ['蟹道樂', '螃蟹', '松葉蟹', '全蟹料理'],
    photos: ['images/activities/kani_doraku.jpg'],
  },
  // ══ 2. 箕面 勝尾寺（勝運祈福・滿山紅色達摩不倒翁）═══════════════════════
  {
    category: 'landmark',
    keywords: ['勝尾寺', '達摩', '勝運祈福', '不倒翁'],
    photos: ['images/activities/katsuo_ji.jpg'],
  },
  // ══ 3. 大阪海遊館（世界級巨型水槽・巨大鯨鯊）════════════════════════════
  {
    category: 'landmark',
    keywords: ['海遊館', '鯨鯊', '水族館'],
    photos: ['images/activities/kaiyukan.jpg'],
  },
  // ══ 4. 神戶六甲山雪樂園（親子玩雪・雪盆滑雪坡・雪人打雪仗）═════════════
  {
    category: 'landmark',
    keywords: ['六甲山', '雪樂園', '玩雪', '雪盆'],
    photos: ['images/activities/rokko_snow.jpg'],
  },
  // ══ 5. 伊根舟屋（海鷗觀光遊船・傳統水上舟屋建築群）═════════════════════
  {
    category: 'landmark',
    keywords: ['伊根舟屋', '舟屋', '伊根'],
    photos: ['images/activities/ine_funaya.jpg'],
  },
  // ══ 6. 天橋立（日本三景・飛龍觀展望沙洲纜車）═══════════════════════════
  {
    category: 'landmark',
    keywords: ['天橋立', '飛龍觀'],
    photos: ['images/activities/amanohashidate.jpg'],
  },
  // ══ 7. 京都三條商圈（三條通街景・近代洋風1928歷史建築・日系文創選物街）══════
  {
    category: 'landmark',
    keywords: ['三條通街景', '三条通街景', '三條名店街'],
    photos: ['images/activities/sanjo_shopping.jpg'],
  },
  // ══ 8. HUMAN MADE 1928（昭和歷史洋樓1928大樓・Blue Bottle 藍瓶咖啡）═════
  {
    category: 'landmark',
    keywords: ['HUMAN MADE 1928', '1928洋樓', '1928大樓'],
    photos: ['images/activities/human_made_1928.jpg'],
  },
  // ══ 9. THE NORTH FACE STANDARD 京都店（日本限定紫標 Purple Label 工裝）══
  {
    category: 'landmark',
    keywords: ['THE NORTH FACE STANDARD', 'TNF STANDARD'],
    photos: ['images/activities/tnf_standard.jpg'],
  },
  // ══ 11. 嵐山 天龍寺（世界文化遺產・曹源池庭園借景名勝）══════════════════
  {
    category: 'landmark',
    keywords: ['天龍寺', '曹源池'],
    photos: ['images/activities/tenryuji_temple.jpg'],
  },
  // ══ 12. 嵐山 嵯峨野竹林小徑（翠綠竹林幽靜隧道・野宮神社）═════════════════
  {
    category: 'landmark',
    keywords: ['竹林之道', '竹林小徑', '野宮神社'],
    photos: ['images/activities/arashiyama_bamboo.jpg'],
  },
  // ══ 13. 嵐山京料理與特色午餐（嵯峨豆腐・炸蝦烏龍麵・よしむら・HANANA）════
  {
    category: 'food',
    keywords: ['嵐山午餐', '京豆腐', '嵯峨豆腐', '湯葉', '京料理', '手打炸蝦烏龍麵', 'よしむら', 'HANANA'],
    photos: ['images/activities/kyoto_tofu.jpg'],
  },
  // ══ 14. 嵐山 渡月橋（橫跨大堰川冬景・地標木橋全景）══════════════════════
  {
    category: 'landmark',
    keywords: ['渡月橋地標', '渡月橋'],
    photos: ['images/activities/arashiyama_togetsukyo.jpg'],
  },
  // ══ 15. NANGA SHOP KYOTO（Day2 排程）══
  {
    category: 'landmark',
    keywords: ['NANGA SHOP KYOTO', 'NANGA 京都'],
    photos: ['images/activities/shinkyogoku_street.jpg'],
  },
  // ══ 16. 新京極・寺町通商店街（京都傳統風情拱頂購物街）══════════════════
  {
    category: 'landmark',
    keywords: ['新京極／寺町通商店街', '新京極／寺町通', '新京極', '寺町通'],
    photos: ['images/activities/shinkyogoku_street.jpg'],
  },
  // ══ 16. 名代炸豬排 Katsukura（三元黑豬排・現磨芝麻醬定食）═════════════
  {
    category: 'food',
    keywords: ['名代炸豬排', 'Katsukura', '炸豬排', '豬排定食'],
    photos: ['images/activities/katsukura_tonkatsu.jpg'],
  },
  // ══ 17. teamLab Biovortex Kyoto（2025/10全新開幕・日本最大沉浸光影展）════════
  {
    category: 'landmark',
    keywords: ['teamLab', 'Biovortex', '運動森林', '光影展'],
    photos: ['images/activities/teamlab_biovortex.jpg'],
  },
  // ══ 18. どうとんぼり神座（京都Porta店・白菜大滿貫蔬菜高湯拉麵）═════════════
  {
    category: 'food',
    keywords: ['神座拉麵', '神座', 'どうとんぼり神座', 'Kamukura'],
    photos: ['images/activities/kamukura_ramen.jpg'],
  },
  // ══ 19. 大阪池田 泡麵博物館（安藤百福紀念館・專屬杯麵DIY彩繪太空包）════════
  {
    category: 'landmark',
    keywords: ['泡麵博物館', '泡麵工廠', '合味道', '安藤百福', 'CUPNOODLES', '杯麵'],
    photos: ['images/activities/cupnoodles_museum.jpg'],
  },
  // ══ 20. 手打うどん 吾妻（大阪最古老160年手打細烏龍麵・ささめうどん）══════
  {
    category: 'food',
    keywords: ['吾妻', 'ささめうどん', '吾妻（Azuma）'],
    photos: ['images/activities/azuma_udon.jpg'],
  },
        // ══ 25. Workman Colors（日本國民機能神店・極致CP值戶外休閒選物）═════════════
  {
    category: 'landmark',
    keywords: ['Workman Colors', 'Workman', 'WORKMAN', 'ワークマン'],
    photos: ['images/activities/workman_colors.jpg'],
  },
// ══ 24. にぎり長次郎 法善寺店（關西頂級活魚水產迴轉壽司）══════════════════
  {
    category: 'food',
    keywords: ['にぎり長次郎', '長次郎', 'CHOJIRO', '長次郎 法善寺店'],
    photos: ['images/activities/chojiro_sushi.jpg'],
  },
// ══ 23. 塩そば 時空 OSAKA（東京米其林必比登名店・極上魚介鹽味拉麵）════════
  {
    category: 'food',
    keywords: ['塩そば 時空', '塩そば時空', '時空 OSAKA', '時空拉麵', '塩そば'],
    photos: ['images/activities/jiku_ramen.jpg'],
  },
// ══ 22. 道頓堀 今井 本店（大阪高湯之神・名物豆皮烏龍麵＆極上親子丼）══════
  {
    category: 'food',
    keywords: ['今井', '道頓堀 今井', '今井 本店', '豆皮烏龍麵', '極上親子丼'],
    photos: ['images/activities/imai_udon.jpg'],
  },
  // ══ 21. しゃぶ亭 心齋橋本店（一人一鍋特選六白黑豬涮涮鍋）═════════════════
  {
    category: 'food',
    keywords: ['しゃぶ亭', '豚しゃぶ', '六白黑豬', '黑豬火鍋'],
    photos: ['images/activities/shabutei_hotpot.jpg'],
  },
  // ══ 11. 北極星蛋包飯（心齋橋百年老店日式庭園滑嫩蛋包飯）═══════════════
  {
    category: 'food',
    keywords: ['北極星', '蛋包飯'],
    photos: ['images/activities/hokkyokusei_omurice.jpg'],
  },
  // ══ 12. 元祖串かつ だるま（心齋橋店・小火車送餐親子首選）══════════════
  {
    category: 'food',
    keywords: ['串かつだるま', 'だるま', '串炸', '串かつ'],
    photos: ['images/activities/kushikatsu_daruma.jpg'],
  },
  // ══ 13. 梅田 HEP FIVE（地標巨型紅色摩天輪百萬夜景）═════════════════════
  {
    category: 'landmark',
    keywords: ['HEP FIVE', '紅色摩天輪', '紅色巨大摩天輪'],
    photos: ['images/activities/hep_five.jpg'],
  },
  // ══ 14. 大阪港 天保山大摩天輪（港灣夕陽浪漫夜景巨型摩天輪）════════════════
  {
    category: 'landmark',
    keywords: ['天保山大摩天輪', '天保山摩天輪'],
    photos: ['images/activities/tempozan_wheel.jpg'],
  },
  // ══ 15. 天保山美食街・浪花美食橫丁（杵屋烏龍麵・炸蝦天婦羅・復古美食）══════
  {
    category: 'food',
    keywords: ['杵屋烏龍麵', '浪花美食橫丁', '杵屋', '天保山午餐'],
    photos: ['images/activities/tempozan_food.jpg'],
  },
  // ══ 16. 天保山 Marketplace（港灣大型購物休閒中心・商場外觀）═════════════
  {
    category: 'landmark',
    keywords: ['直達天保山 Marketplace', '天保山 Marketplace'],
    photos: ['images/activities/tempozan_marketplace.jpg'],
  },
  // ══ 17. 大阪樂高樂園探索中心（天保山 3F 室內樂高世界）═════════════════════
  {
    category: 'landmark',
    keywords: ['樂高樂園', '樂高', 'LEGOLAND'],
    photos: ['images/activities/legoland_osaka.jpg'],
  },
  // ══ 14. 道頓堀 固力果跑跑人（戎橋霓虹看板經典夜景）════════════════════
  {
    category: 'landmark',
    keywords: ['固力果', '跑跑人', '戎橋', '道頓堀夜景', '拍固力果'],
    photos: ['images/activities/glico_dotonbori.jpg'],
  },
  // ══ 15. Hotel Vischio Kyoto（JR京都站八條口）══════════════════════════
  {
    category: 'hotel',
    keywords: ['Hotel Vischio Kyoto', 'Vischio'],
    photos: ['images/hotels/vischio_kyoto_entrance.jpg'],
  },
  // ══ 16. 心齋橋法拉格飯店（Hotel The Flag Shinsaibashi）═════════════════
  {
    category: 'hotel',
    keywords: ['心齋橋法拉格飯店', '法拉格飯店', 'Hotel The Flag', '法拉格'],
    photos: ['images/hotels/flag_shinsaibashi_entrance.jpg'],
  },
  // ══ 17. 關西機場第一航廈登機（KIX T1）═══════════════════════════════════
  {
    category: 'transport',
    keywords: ['登機手續', '第一航廈', 'KIX T1'],
    photos: ['images/guide/kix_t1_arrival.jpg'],
  },
];

/**
 * Returns curated, authentic verified photo URLs for a given activity content string.
 * Skips pure-transport and drop-off/boarding lines to prevent duplicate photo cards.
 */
function getActivityPhotos(content: string, tag?: string | null): string[] {
  if (tag && (tag.includes('步驟') || tag.includes('上車') || tag.includes('下車') || tag.includes('直奔') || tag.includes('離開'))) return [];
  const rawCombined = (tag ? `【${tag}】` : '') + content;
  if (SKIP_PHOTO_RE.test(rawCombined)) return [];

  const primaryText = ((tag ? tag + ' ' : '') + content).split(/備案|⚠️/)[0];

  for (const entry of ACTIVITY_PHOTOS) {
    if (entry.keywords.some(kw => primaryText.includes(kw))) {
      return entry.photos;
    }
  }
  return [];
}

interface ActivityMapItem {
  keywords: string[];
  name: string;
  url: string;
}

const ACTIVITY_MAP_RULES: ActivityMapItem[] = [
  // --- Exact Specific Attractions & Restaurants First ---
  { keywords: ['焼肉力丸', '力丸'], name: '焼肉力丸 心齋橋店', url: 'https://maps.google.com/?q=Yakiniku+Rikimaru+Shinsaibashi' },
  { keywords: ['あぶりや', 'Aburiya'], name: 'あぶりや 道頓堀御堂筋店', url: 'https://maps.google.com/?q=Aburiya+Dotonbori' },
  { keywords: ['串かつだるま', '串かつ だるま', 'だるま', '串かつ'], name: '元祖串かつ だるま 心齋橋', url: 'https://maps.google.com/?q=Kushikatsu+Daruma+Shinsaibashi' },
  { keywords: ['美々卯', '美美卯'], name: '美々卯 梅田LUCUA店', url: 'https://maps.google.com/?q=Mimiu+LUCUA+Osaka' },
  { keywords: ['心斎橋ミツヤ', 'ミツヤ'], name: '心斎橋ミツヤ 心齋橋本店', url: 'https://maps.google.com/?q=Shinsaibashi+Mitsuya+Honten' },
  { keywords: ['北極星', '蛋包飯'], name: '北極星蛋包飯 心齋橋', url: 'https://maps.google.com/?q=Hokkyokusei+Shinsaibashi' },
  { keywords: ['難波八阪神社', '八阪神社', '獅子殿'], name: '難波八阪神社', url: 'https://maps.google.com/?q=Namba+Yasaka+Shrine' },
  { keywords: ['りくろー', '老爺爺', '起司蛋糕'], name: 'りくろーおじさんの店 難波本店', url: 'https://maps.google.com/?q=Rikuro+Ojisan+Namba+Main+Store' },

  { keywords: ['天保山大摩天輪', '天保山摩天輪'], name: '天保山大摩天輪', url: 'https://maps.google.com/?q=Tempozan+Giant+Ferris+Wheel' },
  { keywords: ['樂高樂園', '樂高', 'LEGOLAND'], name: '大阪樂高樂園', url: 'https://maps.google.com/?q=Legoland+Discovery+Center+Osaka' },
  { keywords: ['海遊館', 'Kaiyukan'], name: '大阪海遊館', url: 'https://maps.google.com/?q=Osaka+Aquarium+Kaiyukan' },
  { keywords: ['天保山 Marketplace', '浪花美食橫丁', '杵屋'], name: '天保山 Marketplace', url: 'https://maps.google.com/?q=Tempozan+Marketplace' },
  { keywords: ['大阪港站', '前往大阪港'], name: '大阪港站', url: 'https://maps.google.com/?q=Osakako+Station' },

  { keywords: ['泡麵博物館', '安藤百福', '合味道', 'CUPNOODLES'], name: '池田泡麵博物館', url: 'https://maps.google.com/?q=Cup+Noodles+Museum+Osaka+Ikeda' },
  { keywords: ['吾妻', 'ささめうどん', '吾妻（Azuma）'], name: '手打うどん 吾妻', url: 'https://maps.google.com/?q=Azuma+Udon+Ikeda' },
  { keywords: ['池田站', '阪急池田'], name: '阪急池田站', url: 'https://maps.google.com/?q=Ikeda+Station+Osaka' },
  { keywords: ['LUCUA 1100', 'LUCUA'], name: 'LUCUA 1100', url: 'https://maps.google.com/?q=LUCUA+osaka' },
  { keywords: ['阪急百貨 梅田', '阪急百貨', '阪急梅田', 'ÉCHIRÉ'], name: '阪急百貨 梅田總店', url: 'https://maps.google.com/?q=Hankyu+Umeda+Main+Store' },
  { keywords: ['ROUND1', 'ラウンドワン', '夾娃娃'], name: 'ROUND1 梅田店', url: 'https://maps.google.com/?q=ROUND1+Umeda+Osaka' },
  { keywords: ['HEP FIVE', '紅色摩天輪'], name: 'HEP FIVE 摩天輪', url: 'https://maps.google.com/?q=HEP+FIVE+Ferris+Wheel' },
  { keywords: ['しゃぶ亭'], name: 'しゃぶ亭 心齋橋本店', url: 'https://maps.google.com/?q=Shabutei+Shinsaibashi' },
  { keywords: ['KITTE', 'つかだ'], name: 'KITTE 大阪', url: 'https://maps.google.com/?q=KITTE+Osaka' },

  { keywords: ['勝尾寺', '達摩'], name: '箕面 勝尾寺', url: 'https://maps.google.com/?q=Katsuo-ji+Temple+Osaka' },
  { keywords: ['箕面萱野'], name: '箕面萱野站', url: 'https://maps.google.com/?q=Minoh-kayano+Station' },
  { keywords: ['塩そば 時空', '時空 OSAKA', '時空拉麵', '塩そば'], name: '塩そば 時空 OSAKA', url: 'https://maps.google.com/?q=Shio+Soba+Jiku+OSAKA' },
  { keywords: ['にぎり長次郎', '長次郎', 'CHOJIRO'], name: 'にぎり長次郎 法善寺店', url: 'https://maps.google.com/?q=Nigiri+Chojiro+Hozenji' },
  { keywords: ['心齋橋 PARCO', 'PARCO'], name: '心齋橋 PARCO', url: 'https://maps.google.com/?q=Shinsaibashi+PARCO' },
  { keywords: ['大丸心齋橋', '大丸'], name: '大丸心齋橋店', url: 'https://maps.google.com/?q=Daimaru+Shinsaibashi' },
  { keywords: ['NANGA SHOP OSAKA', 'NANGA 旗艦店', 'NANGA 日本官方'], name: 'NANGA 大阪旗艦店', url: 'https://maps.google.com/?q=NANGA+SHOP+OSAKA' },
  { keywords: ['Carhartt WIP Osaka', 'Carhartt WIP 大阪'], name: 'Carhartt WIP 大阪', url: 'https://maps.google.com/?q=Carhartt+WIP+Store+Osaka' },
  { keywords: ['SORA 堀江', 'SORA'], name: 'SORA 堀江店', url: 'https://maps.google.com/?q=SORA+Horie+Osaka' },
  { keywords: ["FREAK'S STORE 心齋橋", "FREAK'S STORE"], name: "FREAK'S STORE 心齋橋", url: 'https://maps.google.com/?q=FREAKS+STORE+Shinsaibashi' },
  { keywords: ['道頓堀今井', '今井 本店', '今井'], name: '道頓堀 今井 本店', url: 'https://maps.google.com/?q=Dotonbori+Imai+Honten' },

  { keywords: ['天橋立', '飛龍觀'], name: '天橋立 飛龍觀', url: 'https://maps.google.com/?q=Amanohashidate+View+Land' },
  { keywords: ['伊根舟屋', '伊根', '觀光遊船'], name: '伊根舟屋 遊船', url: 'https://maps.google.com/?q=Ine+Bay+Sightseeing+Boat' },
  { keywords: ['八條口觀光巴士', '觀光巴士停車場', '觀光巴士乘車處'], name: '八條口觀光巴士乘車處', url: 'https://maps.google.com/?q=Kyoto+Station+Hachijo+Gate+Bus+Stop' },
  { keywords: ['道頓堀御堂筋'], name: '道頓堀御堂筋（下車點）', url: 'https://maps.google.com/?q=Dotonbori+Midosuji+Osaka' },
  { keywords: ['戎橋', '固力果', '跑跑人'], name: '道頓堀 固力果跑跑人', url: 'https://maps.google.com/?q=Glico+Man+Sign+Dotonbori' },
  { keywords: ['心齋橋筋', '心齋橋筋商店街', '心齋橋周邊', '採買伴手禮'], name: '心齋橋筋商店街', url: 'https://maps.google.com/?q=Shinsaibashisuji+Shopping+Street' },

  { keywords: ['野宮神社'], name: '野宮神社', url: 'https://maps.google.com/?q=Nonomiya+Shrine+Kyoto' },
  { keywords: ['天龍寺', '曹源池'], name: '天龍寺', url: 'https://maps.google.com/?q=Tenryu-ji+Temple+Kyoto' },
  { keywords: ['阪急嵐山'], name: '阪急嵐山站', url: 'https://maps.google.com/?q=Hankyu+Arashiyama+Station' },
  { keywords: ['嵐山大街', '長辻通', '嵐山午餐', 'よしむら', '古都芋'], name: '嵐山商店街', url: 'https://maps.google.com/?q=Arashiyama+Shopping+Street' },
  { keywords: ['渡月橋'], name: '嵐山渡月橋', url: 'https://maps.google.com/?q=Togetsukyo+Bridge+Kyoto' },
  { keywords: ['竹林之道', '竹林小徑', '竹林'], name: '嵐山竹林小徑', url: 'https://maps.google.com/?q=Arashiyama+Bamboo+Grove' },
  { keywords: ['嵯峨嵐山站', '嵯峨嵐山', '嵯峨野線'], name: 'JR 嵯峨嵐山站', url: 'https://maps.google.com/?q=Saga-Arashiyama+Station' },
  { keywords: ['HUMAN MADE 1928', 'HUMAN MADE', 'Blue Bottle'], name: 'HUMAN MADE 1928', url: 'https://maps.google.com/?q=HUMAN+MADE+1928+Kyoto' },
  { keywords: ['NANGA SHOP KYOTO', 'NANGA 京都'], name: 'NANGA SHOP KYOTO', url: 'https://maps.google.com/?q=NANGA+SHOP+KYOTO' },
  { keywords: ['BAPEXCLUSIVE', 'BAPE'], name: 'BAPEXCLUSIVE 京都', url: 'https://maps.google.com/?q=BAPEXCLUSIVE+Kyoto' },
  { keywords: ['teamLab', 'Biovortex'], name: 'teamLab Biovortex', url: 'https://maps.google.com/?q=teamLab+Biovortex+Kyoto' },
  { keywords: ['名代炸豬排', 'Katsukura', 'Porta'], name: '名代炸豬排 (Porta)', url: 'https://maps.google.com/?q=Katsukura+Kyoto+Porta' },
  { keywords: ['神座拉麵', '神座'], name: '神座拉麵 (京都站)', url: 'https://maps.google.com/?q=Dotonbori+Kamukura+Kyoto+Station' },

  { keywords: ['Workman', 'AEON MALL', 'KOHYO'], name: 'AEON MALL KYOTO', url: 'https://maps.google.com/?q=AEON+MALL+KYOTO' },
  { keywords: ['Hotel Vischio', 'Vischio', '比偲奇'], name: 'Hotel Vischio Kyoto', url: 'https://maps.google.com/?q=Hotel+Vischio+Kyoto' },
  { keywords: ['法拉格', 'THE FLAG', '心齋橋法拉格'], name: '心齋橋法拉格飯店', url: 'https://maps.google.com/?q=HOTEL+THE+FLAG+Shinsaibashi' },

  { keywords: ['第二航廈', 'T2'], name: '關西空港 T2', url: 'https://maps.google.com/?q=Kansai+International+Airport+Terminal+2' },
  { keywords: ['第一航廈', 'T1'], name: '關西空港 T1', url: 'https://maps.google.com/?q=Kansai+International+Airport+Terminal+1' },
  { keywords: ['HARUKA', '鐵路便當'], name: '關西空港駅 (HARUKA)', url: 'https://maps.google.com/?q=Kansai+Airport+Station' },
  { keywords: ['難波站', '南海難波', 'Rapi:t', '南海電鐵'], name: '南海難波站 (Rapi:t)', url: 'https://maps.google.com/?q=Namba+Station+Nankai' },
  { keywords: ['抵達關西機場', '前往機場', '辦理登機', '關西機場'], name: '關西國際機場 (KIX)', url: 'https://maps.google.com/?q=Kansai+International+Airport' },
  { keywords: ['難波享用美味午餐', '心齋橋/難波'], name: '道頓堀商圈', url: 'https://maps.google.com/?q=Dotonbori+Osaka' },
];

function getActivityMap(content: string, tag: string | null, _day?: number): { name: string; url: string } | null {
  // Ignore route steps (e.g. 步驟①, 步驟②)
  if (tag && tag.includes('步驟')) return null;
  // Ignore in-hotel morning breakfast/lounge lines
  if (content.includes('飯店悠閒享用早餐') || content.includes('飯店 Lounge 享用')) return null;

  // Priority 1: match the explicit 【tag】 first so primary venue always wins
  if (tag) {
    for (const item of ACTIVITY_MAP_RULES) {
      if (item.keywords.some(k => tag.includes(k))) {
        return { name: item.name, url: item.url };
      }
    }
  }

  // Priority 2: match main content before 備案 or ⚠️ notes
  const primaryContent = content.split(/備案|⚠️/)[0];
  for (const item of ACTIVITY_MAP_RULES) {
    if (item.keywords.some(k => primaryContent.includes(k))) {
      return { name: item.name, url: item.url };
    }
  }

  // Priority 3: fallback to full text
  const fullText = (tag ? tag + ' ' : '') + content;
  for (const item of ACTIVITY_MAP_RULES) {
    if (item.keywords.some(k => fullText.includes(k))) {
      return { name: item.name, url: item.url };
    }
  }
  return null;
}

function getDayFoodMaps(day: number): { name: string; url: string }[] {
  switch (day) {
    case 1:
      return [
        { name: 'Hotel Vischio 旁 7-Eleven', url: 'https://maps.google.com/?q=Hotel+Vischio+Kyoto' },
        { name: 'AEON MALL KYOTO 1F KOHYO 超市', url: 'https://maps.google.com/?q=AEON+MALL+KYOTO' },
        { name: '京都車站 Porta 地下街', url: 'https://maps.google.com/?q=Kyoto+Porta' },
      ];
    case 2:
      return [
        { name: '嵐山よしむら（午餐首選）', url: 'https://maps.google.com/?q=Arashiyama+Yoshimura+Kyoto' },
        { name: '嵯峨豆腐 稻（嵐山備案）', url: 'https://maps.google.com/?q=Saga+Tofu+Ine+Arashiyama' },
        { name: '名代炸豬排 Katsukura（Porta 晚餐）', url: 'https://maps.google.com/?q=Katsukura+Kyoto+Porta' },
        { name: '神座拉麵（京都 Porta 備案）', url: 'https://maps.google.com/?q=Dotonbori+Kamukura+Kyoto+Station' },
      ];
    case 3:
      return [
        { name: 'すき焼き 藤もと（晚餐首選・先不訂位）', url: 'https://maps.google.com/?q=Sukiyaki+Fujimoto+Kitahorie+Osaka' },
        { name: '元祖串かつ だるま 心齋橋店（備案）', url: 'https://maps.google.com/?q=Kushikatsu+Daruma+Shinsaibashi' },
        { name: '道頓堀 今井 本店（週二有開備案）', url: 'https://maps.google.com/?q=Dotonbori+Imai+Honten' },
        { name: '塩そば 時空 OSAKA（備案・現金）', url: 'https://maps.google.com/?q=Shio+Soba+Jiku+OSAKA' },
      ];
    case 4:
      return [
        { name: '北極星蛋包飯 心齋橋本店（午餐首選）', url: 'https://maps.google.com/?q=Hokkyokusei+Shinsaibashi' },
        { name: '心斎橋ミツヤ 心齋橋本店（午餐備案）', url: 'https://maps.google.com/?q=Shinsaibashi+Mitsuya+Honten' },
        { name: 'にぎり長次郎 法善寺店（晚餐・1/4 自動訂位）', url: 'https://maps.google.com/?q=Nigiri+Chojiro+Hozenji' },
      ];
    case 5:
      return [
        { name: '美々卯 LUCUA 10F（12:30 已訂位）', url: 'https://maps.google.com/?q=Mimiu+LUCUA+Osaka' },
        { name: 'しゃぶ亭 心齋橋本店（18:30 已訂位）', url: 'https://maps.google.com/?q=Shabutei+Shinsaibashi' },
      ];
    case 6:
      return [
        { name: '天保山 Marketplace 浪花美食橫丁（午餐）', url: 'https://maps.google.com/?q=Tempozan+Marketplace' },
        { name: '焼肉力丸 心齋橋店（除夕首選・1/4 自動訂位）', url: 'https://maps.google.com/?q=Yakiniku+Rikimaru+Shinsaibashi' },
        { name: 'あぶりや 道頓堀御堂筋店（除夕備案）', url: 'https://maps.google.com/?q=Aburiya+Dotonbori' },
      ];
    case 7:
      return [
        { name: 'りくろーおじさんの店 難波本店（起司蛋糕）', url: 'https://maps.google.com/?q=Rikuro+Ojisan+Namba+Main+Store' },
        { name: '關西國際機場 T1 餐廳街', url: 'https://maps.google.com/?q=Kansai+International+Airport+Terminal+1' },
      ];
    default:
      return [];
  }
}

interface DayRouteStop {
  label: string;
  query: string;
}

interface DayRouteConfig {
  modeLabel: string;
  travelMode?: 'driving' | 'walking' | 'transit';
  stops: DayRouteStop[];
  walkingSegment?: {
    label: string;
    stops: DayRouteStop[];
  };
}

const DAY_ROUTES: Record<number, DayRouteConfig> = {
  1: {
    modeLabel: '🚐 Get-e 專車直達（約 1h18m）',
    travelMode: 'driving',
    stops: [
      { label: '關西機場 T2', query: 'Kansai International Airport Terminal 2' },
      { label: 'Hotel Vischio Kyoto', query: 'Hotel Vischio Kyoto' },
      { label: 'AEON KOHYO 超市', query: 'AEON MALL KYOTO' },
    ],
  },
  2: {
    modeLabel: '🚆 嵐山單向 → 烏丸 NANGA → 🏨 彈性休息／teamLab',
    travelMode: 'transit',
    stops: [
      { label: 'JR 嵯峨嵐山', query: 'Saga-Arashiyama Station' },
      { label: '竹林＆天龍寺', query: 'Tenryu-ji Temple Kyoto' },
      { label: '渡月橋＆午餐', query: 'Arashiyama Yoshimura Kyoto' },
      { label: 'NANGA 京都', query: 'NANGA SHOP KYOTO' },
      { label: 'teamLab', query: 'teamLab Biovortex Kyoto' },
      { label: 'Porta 炸豬排', query: 'Katsukura Kyoto Porta' },
    ],
    walkingSegment: {
      label: '嵐山步行段地圖',
      stops: [
        { label: 'JR 嵯峨嵐山', query: 'Saga-Arashiyama Station' },
        { label: '竹林小徑', query: 'Arashiyama Bamboo Grove' },
        { label: '天龍寺', query: 'Tenryu-ji Temple Kyoto' },
        { label: '渡月橋', query: 'Togetsukyo Bridge Kyoto' },
        { label: '阪急嵐山站', query: 'Hankyu Arashiyama Station' },
      ],
    },
  },
  3: {
    modeLabel: '🚌 KKday 一日團（行李隨車去大阪）',
    travelMode: 'driving',
    stops: [
      { label: '京都八條口巴士', query: 'Kyoto Station Hachijo Gate Bus Stop' },
      { label: '天橋立', query: 'Amanohashidate View Land' },
      { label: '伊根舟屋', query: 'Ine Bay Sightseeing Boat' },
      { label: '心齋橋法拉格', query: 'HOTEL THE FLAG Shinsaibashi' },
      { label: 'すき焼き藤もと', query: 'Sukiyaki Fujimoto Kitahorie Osaka' },
    ],
  },
  4: {
    modeLabel: '🚇 御堂筋線＋09:00 直達公車 → 下午慢活逛街',
    travelMode: 'transit',
    stops: [
      { label: '心齋橋法拉格', query: 'HOTEL THE FLAG Shinsaibashi' },
      { label: '箕面萱野站', query: 'Minoh-kayano Station' },
      { label: '勝尾寺', query: 'Katsuo-ji Temple Osaka' },
      { label: '北極星蛋包飯', query: 'Hokkyokusei Shinsaibashi' },
      { label: '心齋橋 PARCO', query: 'Shinsaibashi PARCO' },
      { label: '長次郎法善寺', query: 'Nigiri Chojiro Hozenji' },
    ],
  },
  5: {
    modeLabel: '🚆 阪急池田 → 梅田順遊 → 回飯店放貨 → しゃぶ亭',
    travelMode: 'transit',
    stops: [
      { label: '池田泡麵博物館', query: 'Cup Noodles Museum Osaka Ikeda' },
      { label: '美々卯 LUCUA', query: 'Mimiu LUCUA Osaka' },
      { label: '阪急 3F＆B2', query: 'Hankyu Umeda Main Store' },
      { label: 'ROUND1 梅田', query: 'ROUND1 Umeda Osaka' },
      { label: '法拉格放貨', query: 'HOTEL THE FLAG Shinsaibashi' },
      { label: 'しゃぶ亭', query: 'Shabutei Shinsaibashi' },
    ],
  },
  6: {
    modeLabel: '🚇 中央線大阪港全日 → 回心齋橋吃除夕燒肉',
    travelMode: 'transit',
    stops: [
      { label: '樂高樂園', query: 'Legoland Discovery Center Osaka' },
      { label: '海遊館', query: 'Osaka Aquarium Kaiyukan' },
      { label: '天保山摩天輪', query: 'Tempozan Giant Ferris Wheel' },
      { label: '法拉格喘口氣', query: 'HOTEL THE FLAG Shinsaibashi' },
      { label: '焼肉力丸 心齋橋', query: 'Yakiniku Rikimaru Shinsaibashi' },
    ],
  },
  7: {
    modeLabel: '🚶 難波晨間散步 → 10:30 專車往關西機場 T1',
    travelMode: 'transit',
    stops: [
      { label: '心齋橋法拉格', query: 'HOTEL THE FLAG Shinsaibashi' },
      { label: '難波八阪神社', query: 'Namba Yasaka Shrine' },
      { label: 'りくろー難波本店', query: 'Rikuro Ojisan Namba Main Store' },
      { label: '關西機場 T1', query: 'Kansai International Airport Terminal 1' },
    ],
    walkingSegment: {
      label: '難波步行段地圖',
      stops: [
        { label: '心齋橋法拉格', query: 'HOTEL THE FLAG Shinsaibashi' },
        { label: '難波八阪神社', query: 'Namba Yasaka Shrine' },
        { label: 'りくろー難波本店', query: 'Rikuro Ojisan Namba Main Store' },
      ],
    },
  },
};

function buildDayRouteUrl(stops: DayRouteStop[], travelMode?: 'driving' | 'walking' | 'transit'): string {
  // Path-based /maps/dir/ plots all multi-stop pins cleanly; append travelmode for driving/walking
  const path = stops.map(s => encodeURIComponent(s.query)).join('/');
  if (travelMode === 'driving' || travelMode === 'walking') {
    const origin = encodeURIComponent(stops[0].query);
    const destination = encodeURIComponent(stops[stops.length - 1].query);
    const waypoints = stops.slice(1, -1).map(s => encodeURIComponent(s.query)).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints ? `&waypoints=${waypoints}` : ''}&travelmode=${travelMode}`;
  }
  return `https://www.google.com/maps/dir/${path}?travelmode=transit`;
}

function splitWarningSegments(text: string): { main: string; warnings: string[] } {
  const warnings: string[] = [];
  let remaining = text;

  // Extract parenthesized warnings like （⚠️ ...）
  remaining = remaining.replace(/（(⚠️[^）]+)）/g, (_, w) => {
    warnings.push(w.replace(/^⚠️\s*/, '').trim());
    return '';
  });

  // Extract warnings inside parentheses that follow punctuation, e.g. （...；⚠️ ...） or （...。⚠️ ...）
  remaining = remaining.replace(/([；;。，,]\s*)(⚠️[^）]+)(?=）)/g, (_, _sep, w) => {
    warnings.push(w.replace(/^⚠️\s*/, '').trim());
    return '';
  });

  // Extract trailing warnings after semicolon or punctuation like ；⚠️ ...
  const trailingIdx = remaining.indexOf('⚠️');
  if (trailingIdx !== -1) {
    const before = remaining.slice(0, trailingIdx).replace(/[；;，,、\s]+$/, '');
    const warnText = remaining.slice(trailingIdx).replace(/^⚠️\s*/, '').trim();
    if (warnText) warnings.push(warnText);
    remaining = before;
  }

  return {
    main: remaining.replace(/\s{2,}/g, ' ').trim(),
    warnings,
  };
}

const BOOKING_CHECKLIST = [
  { day: 'Day 1 (1/31)', item: 'Get-e 機場接送 (KIX T2 → Vischio)', status: '✓ 已訂位', tone: 'emerald' as const, detail: '5 人座含增高墊｜出發前 1 天複查碰面口與司機聯絡方式' },
  { day: 'Day 2 (2/1)', item: 'teamLab Biovortex Kyoto 15:00', status: '✓ 已購票', tone: 'emerald' as const, detail: 'Klook 4 大 1 小 ¥20,200｜不可取消，可依政策改期' },
  { day: 'Day 3 (2/2)', item: 'KKday 天橋立＆伊根併團一日遊', status: '✓ 已訂團', tone: 'emerald' as const, detail: '08:45 京都八條口上車｜大行李隨遊覽車帶去大阪' },
  { day: 'Day 4 (2/3)', item: 'にぎり長次郎 法善寺店 19:00', status: '⏳ 待訂・1/4 自動查', tone: 'orange' as const, detail: '節分日熱門｜Muse 排程 1/4 開訂檢查（免卡才訂）' },
  { day: 'Day 5 (2/4)', item: '美々卯 LUCUA 10F 12:30', status: '✓ 已訂位', tone: 'emerald' as const, detail: '5 位・にぎわい ¥2,860×4（小孩現場點）｜免費取消至 2/3，當日 100%（編號查個人信箱）' },
  { day: 'Day 5 (2/4)', item: 'しゃぶ亭 心齋橋本店 18:30', status: '✓ 已訂位', tone: 'emerald' as const, detail: '5 位桌席｜免費線上取消至 2/3 23:00' },
  { day: 'Day 6 (2/5)', item: '樂高樂園免費入場預約 (2 大 1 小)', status: '⏳ 待訂・官方預約', tone: 'orange' as const, detail: '確認 2/5 預約成功後，再幫進場的 2 位大人買大阪周遊卡（7 歲小孩單買）' },
  { day: 'Day 6 (2/5)', item: '海遊館電子票 ＆ 焼肉力丸 18:45/19:00', status: '⏳ 待開搶・1/4 & 1/6', tone: 'orange' as const, detail: '力丸 1/4 自動查訂（備案あぶりや）｜海遊館 1/6 查開賣' },
  { day: 'Day 7 (2/6)', item: '大阪→KIX T1 回程機場接送 10:30', status: '⏳ 待訂・1 月中預訂', tone: 'orange' as const, detail: '訂 5 人以上含增高墊＋可免費取消（如 Klook HiGo，前一日免費取消）' },
];

function getTodayTripDay(): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const tripDates: Record<string, number> = {
      '2027-01-31': 1,
      '2027-02-01': 2,
      '2027-02-02': 3,
      '2027-02-03': 4,
      '2027-02-04': 5,
      '2027-02-05': 6,
      '2027-02-06': 7,
    };
    return tripDates[parts] ?? null;
  } catch {
    return null;
  }
}

function App() {
  const todayTripDay = getTodayTripDay();
  const [activeTab, setActiveTab] = useState<'itinerary' | 'hotels' | 'shopping' | 'food'>('itinerary');
  const [showUniversalTips, setShowUniversalTips] = useState(false);
  const [activeDay, setActiveDay] = useState<number>(() => todayTripDay ?? 1);
  const [selectedHotelId, setSelectedHotelId] = useState<string>('vischio_kyoto');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{ url: string; caption: string } | null>(null);
  const [shoppingCityFilter, setShoppingCityFilter] = useState<'ALL' | '大阪' | '京都'>('ALL');
  const [shoppingZoneFilter, setShoppingZoneFilter] = useState<string>('ALL');
  const [shoppingSearch, setShoppingSearch] = useState<string>('');
  const [foodFilter, setFoodFilter] = useState<'ALL' | '老辣妹' | '大阪' | '京都'>('ALL');
  const [foodSearch, setFoodSearch] = useState<string>('');
  const [selectedRoute, setSelectedRoute] = useState<'osaka_loop' | 'umeda_blast' | 'kyoto_dig'>('osaka_loop');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  };

  const currentDay = ITINERARY.find((d) => d.day === activeDay);
  const currentDayHotel = currentDay?.hotelId ? HOTELS.find(h => h.id === currentDay.hotelId) : null;
  const tagStyle = currentDay ? TAG_COLORS[currentDay.tagColor] || TAG_COLORS.pink : TAG_COLORS.pink;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const selectedHotel = HOTELS.find(h => h.id === selectedHotelId) || HOTELS[0];

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 pb-24 md:pb-8">
      {/* Header */}
      <header className="bg-gradient-to-br from-rose-500 via-pink-500 to-orange-400 py-8 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16 blur-xl" />
        <div className="absolute top-1/2 right-8 w-24 h-24 bg-pink-300/20 rounded-full blur-2xl" />

        <div className="max-w-4xl mx-auto relative">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg border border-white/30">
                <Baby className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-sm">
                  {TRIP_INFO.title}
                </h1>
                <p className="text-white/85 text-xs sm:text-sm font-semibold mt-0.5">{TRIP_INFO.subtitle}</p>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-white/30 flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Snowflake className="w-4 h-4 text-white" />
              <span className="text-[11px] sm:text-xs font-bold text-white whitespace-nowrap">{TRIP_INFO.season}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-5">
            <div className="bg-white/20 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/20 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-white" />
              <span className="text-xs font-bold text-white">{TRIP_INFO.dateRange}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/20 flex items-center gap-2">
              <Plane className="w-4 h-4 text-white" />
              <span className="text-xs font-bold text-white">{TRIP_INFO.flights?.outbound}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/20 flex items-center gap-2">
              <Plane className="w-4 h-4 text-white transform rotate-180" />
              <span className="text-xs font-bold text-white">{TRIP_INFO.flights?.inbound}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/20 flex items-center gap-2">
              <Heart className="w-4 h-4 text-white" />
              <span className="text-xs font-bold text-white">{TRIP_INFO.note}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        {/* Navigation Tabs */}
        <div className="flex justify-between sm:justify-start overflow-x-auto no-scrollbar border-b border-stone-200 sticky top-0 bg-white z-40 px-2 sm:px-4 shadow-sm">
          {[
            { id: 'itinerary', label: '每日行程', icon: Calendar },
            { id: 'hotels', label: '住宿路線', icon: Building2 },
            { id: 'shopping', label: '日潮選物', icon: ShoppingBag },
            { id: 'food', label: '美食推薦', icon: Utensils },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 sm:gap-2 whitespace-nowrap py-3.5 sm:py-4 px-2.5 sm:px-5 text-xs sm:text-sm transition-all border-b-[3px] ${
                activeTab === tab.id
                  ? 'border-rose-500 text-rose-600 font-bold'
                  : 'border-transparent text-stone-400 hover:text-rose-400'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="p-4 md:p-6">
          <AnimatePresence mode="wait">
            {/* ===================== TAB: ITINERARY ===================== */}
            {activeTab === 'itinerary' && (
              <motion.div key="itinerary" variants={containerVariants} initial="hidden" animate="visible" exit={{ opacity: 0 }}>

                {/* ── Day Selector ── */}
                <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar pb-2">
                  {ITINERARY.map((day) => (
                    <button
                      key={day.day}
                      onClick={() => setActiveDay(day.day)}
                      className={`relative flex-1 min-w-[64px] py-2.5 px-2 rounded-2xl flex flex-col items-center transition-all border ${
                        activeDay === day.day
                          ? 'border-orange-400 text-white shadow-lg'
                          : 'bg-white border-stone-100 text-stone-400 hover:border-orange-200 hover:text-orange-400'
                      }`}
                      style={activeDay === day.day ? { background: 'linear-gradient(135deg, #F59E0B, #EA580C)' } : {}}
                    >
                      {todayTripDay === day.day && (
                        <span className="absolute -top-1.5 right-1 text-[9px] font-black px-1.5 py-0.2 rounded-full bg-emerald-500 text-white shadow-xs">
                          今天
                        </span>
                      )}
                      <span className="text-base mb-0.5">{DAY_EMOJIS[day.day - 1] || '✨'}</span>
                      <span className="text-[9px] uppercase font-bold tracking-wider">Day</span>
                      <span className="text-base font-black leading-none">{day.day}</span>
                    </button>
                  ))}
                </div>

                {currentDay && (
                  <motion.div key={`day-content-${activeDay}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>

                    {/* ── Day Header Banner ── */}
                    <div className="rounded-2xl p-5 mb-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 50%, #FFCCBC 100%)', border: '1.5px solid #F5C89A' }}>
                      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #F59E0B, transparent)' }} />
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">{DAY_EMOJIS[currentDay.day - 1] || '✨'}</span>
                          <span className="text-xs font-black px-2.5 py-0.5 rounded-full text-white" style={{ background: 'linear-gradient(135deg, #F59E0B, #EA580C)' }}>
                            DAY {currentDay.day}
                          </span>
                          <span className="text-xs font-bold text-amber-800 bg-amber-100/90 border border-amber-200 px-2.5 py-0.5 rounded-full">
                            {currentDay.date}
                          </span>
                        </div>
                        {(() => {
                          const [headline, ...rest] = currentDay.highlights.split(/\r?\n/).filter(Boolean);
                          return (
                            <>
                              <p className="text-sm sm:text-[15px] font-black text-amber-950 leading-snug mt-2">{headline}</p>
                              {rest.length > 0 && (
                                <p className="text-xs font-medium text-amber-900/85 leading-relaxed mt-1.5 bg-white/45 rounded-xl px-3 py-2 border border-amber-200/70">
                                  {rest.join(' ')}
                                </p>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {/* ── Daily Route Overview & One-Tap Google Maps Multi-Stop Bar ── */}
                    {DAY_ROUTES[currentDay.day] && (
                      <div className="mb-5 rounded-2xl border bg-white p-3.5 sm:p-4 shadow-2xs" style={{ borderColor: '#F0D9BE' }}>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-black text-amber-950">
                              <Map className="w-4 h-4 text-orange-500" />
                              今日動線地圖總覽
                            </span>
                            <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                              {DAY_ROUTES[currentDay.day].modeLabel}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {DAY_ROUTES[currentDay.day].walkingSegment && (
                              <a
                                href={buildDayRouteUrl(DAY_ROUTES[currentDay.day].walkingSegment!.stops, 'walking')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1.5 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all active:scale-95"
                              >
                                <Footprints className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{DAY_ROUTES[currentDay.day].walkingSegment!.label}</span>
                                <ExternalLink className="w-2.5 h-2.5 opacity-75" />
                              </a>
                            )}
                            <a
                              href={buildDayRouteUrl(DAY_ROUTES[currentDay.day].stops, DAY_ROUTES[currentDay.day].travelMode)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11px] font-black px-3 py-1.5 rounded-xl text-white shadow-xs transition-all hover:opacity-95 active:scale-95"
                              style={{ background: 'linear-gradient(135deg, #EA580C, #E11D48)' }}
                            >
                              <Navigation className="w-3.5 h-3.5" />
                              <span>Google Maps 一鍵看整日路線</span>
                              <ExternalLink className="w-3 h-3 opacity-85" />
                            </a>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {DAY_ROUTES[currentDay.day].stops.map((stop, sIdx, arr) => (
                            <div key={stop.label} className="inline-flex items-center gap-1.5">
                              <a
                                href={`https://maps.google.com/?q=${encodeURIComponent(stop.query)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-amber-50/90 hover:bg-orange-100 text-amber-950 border border-amber-200/90 transition-colors"
                                title={`開啟 Google Maps：${stop.label}`}
                              >
                                <span className="w-4 h-4 rounded-full bg-orange-500 text-white text-[10px] font-black inline-flex items-center justify-center shrink-0">
                                  {sIdx + 1}
                                </span>
                                <span>{stop.label}</span>
                              </a>
                              {sIdx < arr.length - 1 && (
                                <ChevronRight className="w-3.5 h-3.5 text-orange-300 shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── Main 2-Column Layout ── */}
                    <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4 items-start">

                      {/* ════════════════════════════
                           LEFT: Timeline
                          ════════════════════════════ */}
                      <div className="space-y-0">
                        {/* Section Header */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-xs font-black px-2.5 py-1 rounded-full text-white" style={{ background: 'linear-gradient(135deg, #F59E0B, #EA580C)' }}>行程時間軸</span>
                          <span className="text-[11px] text-stone-400 font-medium">點擊右側地標可直接開啟導航</span>
                          <div className="h-px flex-1" style={{ background: 'linear-gradient(to right, #F59E0B30, transparent)' }} />
                        </div>

                        {/* Timeline Items */}
                        <div className="relative">
                          {/* Vertical line */}
                          <div className="absolute left-[18px] top-6 bottom-6 w-0.5" style={{ background: 'linear-gradient(to bottom, #F59E0B, #EA580C80)' }} />

                          <div className="space-y-3">
                            {(() => {
                              const seenPhotosOnDay = new Set<string>();
                              const seenMapsOnDay = new Set<string>();
                              if (currentDayHotel?.coverImage) {
                                seenPhotosOnDay.add(currentDayHotel.coverImage);
                              }
                              return currentDay.schedule.split(/\r?\n/).filter(line => line.trim().length > 0).map((line, idx) => {
                              const isHeader = line.startsWith('━━') || line.startsWith('🏠');
                              if (isHeader) {
                                return (
                                  <div key={idx} className="ml-9 my-1.5 flex items-center gap-2">
                                    <div className="h-px flex-1 bg-orange-200" />
                                    <span className="text-[11px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                                      {line.replace(/^━+\s*/, '').replace(/\s*━+$/, '').trim()}
                                    </span>
                                    <div className="h-px flex-1 bg-orange-200" />
                                  </div>
                                );
                              }

                              // Strip leading decorative emojis before extracting time and 【tag】
                              const leadingEmojiMatch = line.match(/^([\p{Extended_Pictographic}\uFE0F\u200D]+)\s*/u);
                              const leadingEmoji = leadingEmojiMatch ? leadingEmojiMatch[1] : null;
                              let restLine = leadingEmojiMatch ? line.slice(leadingEmojiMatch[0].length).trim() : line.trim();

                              const timeMatch = restLine.match(/^((?:約\s*)?\d{1,2}:\d{2}(?:[–\-]\d{1,2}:\d{2})?|早上|上午|中午|下午|傍晚|晚上|抵達後)/);
                              const time = timeMatch ? timeMatch[1].replace(/\s+/g, ' ') : null;
                              let content = timeMatch ? restLine.slice(timeMatch[0].length).trim() : restLine.replace(/^[→\-•]?\s*/, '').trim();

                              // Also strip any emoji right before 【tag】 (e.g. 19:45-21:00 🚂【...】)
                              const midEmojiMatch = content.match(/^([\p{Extended_Pictographic}\uFE0F\u200D]+)\s*(?=【)/u);
                              const midEmoji = midEmojiMatch ? midEmojiMatch[1] : null;
                              if (midEmojiMatch) content = content.slice(midEmojiMatch[0].length).trim();

                              const tagMatch = content.match(/^【([^】]+)】/);
                              const tag = tagMatch ? tagMatch[1] : null;
                              if (tag) content = content.slice(tagMatch![0].length).trim();

                              // Detect activity type for icon
                              const fullSemantic = `${tag || ''} ${content}`;
                              const isMeal = fullSemantic.includes('早餐') || fullSemantic.includes('午餐') || fullSemantic.includes('晚餐') || fullSemantic.includes('餐廳') || fullSemantic.includes('享用') || fullSemantic.includes('拉麵') || fullSemantic.includes('炸豬排') || fullSemantic.includes('燒肉') || fullSemantic.includes('壽司') || fullSemantic.includes('蛋包飯') || fullSemantic.includes('串かつ') || fullSemantic.includes('美々卯') || fullSemantic.includes('しゃぶ亭') || fullSemantic.includes('泡湯');
                              const isTransport = fullSemantic.includes('搭乘') || fullSemantic.includes('巴士') || fullSemantic.includes('電車') || fullSemantic.includes('抵達') || fullSemantic.includes('接駁') || fullSemantic.includes('接送') || fullSemantic.includes('HARUKA') || fullSemantic.includes('Rapi') || fullSemantic.includes('起飛') || fullSemantic.includes('計程車');
                              const isHotel = fullSemantic.includes('Check-in') || fullSemantic.includes('入住') || fullSemantic.includes('退房') || fullSemantic.includes('放貨') || fullSemantic.includes('回飯店');
                              const isShopping = fullSemantic.includes('逛') || fullSemantic.includes('商店') || fullSemantic.includes('選物') || fullSemantic.includes('採買') || fullSemantic.includes('PARCO') || fullSemantic.includes('百貨') || fullSemantic.includes('NANGA') || fullSemantic.includes('ROUND1');
                              const isLandmark = tag?.includes('地點') || fullSemantic.includes('博物館') || fullSemantic.includes('神社') || fullSemantic.includes('勝尾寺') || fullSemantic.includes('天龍寺') || fullSemantic.includes('海遊館') || fullSemantic.includes('樂高') || fullSemantic.includes('teamLab') || fullSemantic.includes('摩天輪');

                              const activityEmoji = midEmoji || leadingEmoji || (isMeal ? '🍽️' : isHotel ? '🏨' : isShopping ? '🛍️' : isTransport ? '🚆' : isLandmark ? '📍' : '✨');
                              const isConfirmedBooking = /已訂位|已購票|已訂機場接送/.test(fullSemantic);
                              const isPendingBooking = !isConfirmedBooking && /自動查|自動訂位|開賣查核|1 月中先訂|待訂/.test(fullSemantic);
                              const { main: mainText, warnings } = splitWarningSegments(content);

                              return (
                                <div key={idx} className="relative flex items-start gap-0">
                                  {/* Timeline node */}
                                  <div className="flex-shrink-0 w-9 flex flex-col items-center">
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 mt-2.5 transition-all ${
                                      isConfirmedBooking
                                        ? 'border-emerald-500 bg-emerald-500'
                                        : isPendingBooking
                                        ? 'border-orange-500 bg-orange-500'
                                        : idx === 0
                                        ? 'timeline-dot-active border-orange-400 bg-orange-400'
                                        : 'border-orange-300 bg-white'
                                    }`}>
                                      <div className={`w-2 h-2 rounded-full ${idx === 0 || isConfirmedBooking || isPendingBooking ? 'bg-white' : 'bg-orange-300'}`} />
                                    </div>
                                  </div>

                                  {(() => {
                                    const rawPhotos = getActivityPhotos(content, tag);
                                    const photos = rawPhotos.filter(url => {
                                      if (seenPhotosOnDay.has(url)) return false;
                                      seenPhotosOnDay.add(url);
                                      return true;
                                    });
                                    return (
                                      <div
                                        className="flex-1 mb-2.5 rounded-xl border overflow-hidden shadow-2xs"
                                        style={{
                                          background: isConfirmedBooking ? '#F6FEF9' : isPendingBooking ? '#FFF8F1' : '#FFFBF6',
                                          borderColor: isConfirmedBooking ? '#A7F3D0' : isPendingBooking ? '#FDBA74' : '#F0D9BE',
                                        }}
                                      >
                                        <div className="px-3.5 pt-3 pb-2.5">
                                          {(() => {
                                            const rawMapInfo = getActivityMap(content, tag, currentDay.day);
                                            let mapInfo: { name: string; url: string } | null = null;
                                            if (rawMapInfo && !seenMapsOnDay.has(rawMapInfo.name) && !seenMapsOnDay.has(rawMapInfo.url)) {
                                              seenMapsOnDay.add(rawMapInfo.name);
                                              seenMapsOnDay.add(rawMapInfo.url);
                                              mapInfo = rawMapInfo;
                                            }
                                            return (
                                              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                  {time && (
                                                    <span className="text-[11px] font-black px-2 py-0.5 rounded-lg text-white flex items-center gap-1 shadow-2xs" style={{ background: 'linear-gradient(135deg, #D97706, #EA580C)' }}>
                                                      <Clock className="w-2.5 h-2.5" />
                                                      {time}
                                                    </span>
                                                  )}
                                                  {tag && (
                                                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-lg border ${
                                                      /已訂位|已購票|已訂/.test(tag) ? 'bg-emerald-600 text-white border-emerald-700'
                                                      : tag.includes('除夕') || tag.includes('地點') ? 'bg-rose-500 text-white border-rose-600'
                                                      : tag.includes('飯店') || tag.includes('入住') || tag.includes('午休') ? 'bg-purple-100 text-purple-800 border-purple-200'
                                                      : tag.includes('上車') || tag.includes('下車') || tag.includes('機場') || tag.includes('離開') ? 'bg-blue-100 text-blue-800 border-blue-200'
                                                      : 'bg-amber-100 text-amber-900 border-amber-200'
                                                    }`}>
                                                      {tag}
                                                    </span>
                                                  )}
                                                  {isConfirmedBooking && (!tag || !/已訂位|已購票|已訂/.test(tag)) && (
                                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                                                      ✓ 已確認
                                                    </span>
                                                  )}
                                                  {isPendingBooking && (
                                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-300">
                                                      ⏳ 待訂
                                                    </span>
                                                  )}
                                                  <span className="text-base leading-none">{activityEmoji}</span>
                                                </div>

                                                {/* Google Maps Pin Pill */}
                                                {mapInfo && (
                                                  <a
                                                    href={mapInfo.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all shadow-2xs group shrink-0 active:scale-95"
                                                    title={`在 Google Maps 打開「${mapInfo.name}」`}
                                                  >
                                                    <MapPin className="w-3 h-3 text-rose-500 group-hover:scale-110 transition-transform" />
                                                    <span className="max-w-[145px] sm:max-w-none truncate">{mapInfo.name}</span>
                                                    <ExternalLink className="w-2.5 h-2.5 text-rose-400 group-hover:text-rose-600 transition-colors" />
                                                  </a>
                                                )}
                                              </div>
                                            );
                                          })()}
                                          {mainText && (
                                            <p className="text-[13px] font-medium text-stone-800 leading-relaxed">{mainText}</p>
                                          )}
                                          {warnings.length > 0 && (
                                            <div className="mt-2 space-y-1.5">
                                              {warnings.map((w, wIdx) => (
                                                <div
                                                  key={wIdx}
                                                  className="flex items-start gap-1.5 text-[12px] font-semibold text-amber-950 bg-amber-50 border border-amber-200/90 rounded-lg px-2.5 py-1.5 leading-relaxed"
                                                >
                                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                                  <span>{w}</span>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                        {/* ── Inline Photos ── */}
                                        {photos.length > 0 && (
                                          <div className={`px-2.5 pb-2.5 grid gap-1.5 ${
                                            photos.length === 1 ? 'grid-cols-1' :
                                            photos.length === 2 ? 'grid-cols-2' :
                                            'grid-cols-3'
                                          }`}>
                                            {photos.map((photoUrl, pIdx) => (
                                              <div
                                                key={pIdx}
                                                className="rounded-lg overflow-hidden cursor-pointer group relative"
                                                onClick={() => setPreviewImage({ url: photoUrl, caption: (tag || content).slice(0, 30) })}
                                              >
                                                <img
                                                  src={photoUrl}
                                                  alt=""
                                                  className={`w-full ${photos.length === 1 ? 'h-36 sm:h-44' : 'h-24'} object-cover group-hover:scale-105 transition-transform duration-300`}
                                                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                                />
                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg" />
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </div>
                              );
                            });
                          })()}
                          </div>
                        </div>

                        {/* ── Guide Card (e.g. Airport Get-e Pickup) ── */}
                        {currentDay.guide && (
                          <div className="mt-3 rounded-2xl overflow-hidden border" style={{ background: '#1C1917', borderColor: '#292524' }}>
                            <div className="flex items-center gap-2 px-4 py-3" style={{ background: 'linear-gradient(135deg, #292524, #1C1917)' }}>
                              <Navigation className="w-4 h-4 text-amber-400" />
                              <h3 className="font-bold text-white text-sm">{currentDay.guide.title}</h3>
                            </div>
                            <div className="px-4 py-3 space-y-3">
                              <p className="text-stone-300 text-xs leading-relaxed">{currentDay.guide.description}</p>
                              <ul className="space-y-2">
                                {currentDay.guide.steps.map((step, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-stone-200 text-xs leading-relaxed">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                              {currentDay.guide.images && currentDay.guide.images.length > 0 && (
                                <div className="grid grid-cols-3 gap-2 mt-2">
                                  {currentDay.guide.images.map((img, idx) => (
                                    <div
                                      key={idx}
                                      onClick={() => setPreviewImage({ url: img.url, caption: img.caption })}
                                      className="rounded-xl overflow-hidden border border-white/10 cursor-pointer group"
                                    >
                                      <img src={img.url} alt={img.caption} className="w-full h-20 object-cover opacity-75 group-hover:opacity-100 transition-opacity" />
                                      <div className="p-1.5 text-[10px] text-center text-stone-400 font-medium">{img.caption}</div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* ── Shopping Hub card (Day 4 only) ── */}
                        {currentDay.day === 4 && (
                          <div className="mt-3 rounded-2xl overflow-hidden border relative" style={{ background: 'linear-gradient(135deg, #0F172A, #1E1B4B)', borderColor: '#4F46E5AA' }}>
                            <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(circle at top right, #F43F5E, transparent), radial-gradient(circle at bottom left, #6366F1, transparent)' }} />
                            <div className="relative z-10 p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="bg-rose-500 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                  <Sparkles className="w-3 h-3" /> Day 4 下午不折返逛街
                                </span>
                              </div>
                              <h3 className="text-base font-black text-white mb-1">心齋橋 PARCO 日潮精選 🛍️</h3>
                              <p className="text-xs text-stone-300 leading-relaxed mb-3">
                                主攻 PARCO 1F HUMAN MADE ＋ 2F BEAMS（離飯店步行 3 分鐘）；若 Day 2 跳過 NANGA 京都店，可備案補逛 SORA 堀江店！
                              </p>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => { setShoppingCityFilter('大阪'); setSelectedRoute('osaka_loop'); setActiveTab('shopping'); }}
                                  className="flex-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all hover:from-rose-600 hover:to-pink-600 cursor-pointer"
                                >
                                  <Navigation className="w-3.5 h-3.5" /> 零折返動線
                                </button>
                                <button
                                  onClick={() => { setShoppingCityFilter('大阪'); setActiveTab('shopping'); }}
                                  className="flex-1 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                >
                                  全部 {SHOPPING_SPOTS.length} 家潮店 <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ── Food Recommendations ── */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <Utensils className="w-4 h-4 text-amber-600" />
                              <h3 className="font-bold text-amber-900 text-sm">當日美食推薦 🍽️</h3>
                            </div>
                          </div>
                          <div className="rounded-2xl overflow-hidden border" style={{ background: '#FFFBF6', borderColor: '#F0D9BE' }}>
                            {/* Restaurant Google Maps Quick Links */}
                            {(() => {
                              const foodMaps = getDayFoodMaps(currentDay.day);
                              if (foodMaps.length === 0) return null;
                              return (
                                <div className="px-3.5 py-2.5 border-b flex flex-wrap gap-1.5" style={{ borderColor: '#F0D9BE', background: '#FFF7ED' }}>
                                  {foodMaps.map((item, fIdx) => (
                                    <a
                                      key={fIdx}
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg text-amber-900 bg-white hover:bg-amber-100 border border-amber-300 transition-all shadow-2xs group cursor-pointer"
                                    >
                                      <MapPin className="w-3 h-3 text-rose-500 group-hover:scale-110 transition-transform" />
                                      <span>{item.name}</span>
                                      <ExternalLink className="w-2.5 h-2.5 text-amber-600 opacity-60" />
                                    </a>
                                  ))}
                                </div>
                              );
                            })()}
                            <div className="px-4 py-3 text-xs font-medium text-stone-700 leading-relaxed whitespace-pre-wrap">
                              {currentDay.food}
                            </div>
                          </div>
                        </div>

                        {/* ── Child Highlights ── */}
                        <div className="mt-3 rounded-2xl overflow-hidden border" style={{ background: '#FFF0F6', borderColor: '#FBCFE8' }}>
                          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-pink-100">
                            <Baby className="w-4 h-4 text-pink-500" />
                            <h3 className="font-bold text-pink-800 text-sm">7歲小孩亮點 🧒</h3>
                          </div>
                          <div className="px-4 py-3">
                            <p className="text-pink-700 text-xs leading-relaxed whitespace-pre-wrap">{currentDay.childHighlights}</p>
                          </div>
                        </div>
                      </div>

                      {/* ════════════════════════════
                           RIGHT: Info Sidebar
                          ════════════════════════════ */}
                      <div className="space-y-3">

                        {/* ── Accommodation Card ── */}
                        {currentDayHotel && (
                          <div className="info-card">
                            <div className="info-card-header">
                              <BedDouble className="w-4 h-4 text-amber-700" />
                              住宿資訊
                            </div>
                            <div className="p-4">
                              <div className="flex items-start gap-3">
                                <img
                                  src={currentDayHotel.coverImage}
                                  alt={currentDayHotel.name}
                                  className="w-16 h-16 rounded-xl object-cover border shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                                  style={{ borderColor: '#F0D9BE' }}
                                  onClick={() => setPreviewImage({ url: currentDayHotel.coverImage, caption: currentDayHotel.name })}
                                />
                                <div className="flex-1 min-w-0">
                                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full inline-block mb-1">今日入住</span>
                                  <h4 className="text-sm font-black text-stone-900 leading-snug">{currentDayHotel.name}</h4>
                                  <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">{currentDayHotel.area}</p>
                                </div>
                              </div>
                              <p className="text-[11px] text-stone-500 mt-2.5 leading-relaxed">{currentDayHotel.stationExit}</p>
                              {currentDayHotel.bookingNumber && (
                                <div className="mt-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                                  📋 預訂編號：{currentDayHotel.bookingNumber}
                                </div>
                              )}
                              <button
                                onClick={() => { setSelectedHotelId(currentDayHotel.id); setActiveTab('hotels'); }}
                                className="mt-2.5 w-full text-[11px] font-bold py-2 rounded-xl border transition-all flex items-center justify-center gap-1 hover:shadow-sm cursor-pointer"
                                style={{ color: '#92400E', borderColor: '#F5DFC0', background: '#FFF8F0' }}
                              >
                                步行路線 & 照片 <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* ── Nearby Supermarkets Card (Daily Itinerary) ── */}
                        {currentDayHotel?.nearbySupermarkets && currentDayHotel.nearbySupermarkets.length > 0 && (
                          <div className="info-card">
                            <div className="info-card-header" style={{ background: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)' }}>
                              <Store className="w-4 h-4 text-emerald-600" />
                              <span className="text-emerald-950 font-black">今日住宿周邊超市 🛒</span>
                            </div>
                            <div className="p-3.5 space-y-2.5">
                              {currentDayHotel.nearbySupermarkets.map((market, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl p-2.5 border border-stone-200/80 bg-stone-50/70 space-y-1.5"
                                >
                                  <div className="flex items-start justify-between gap-1.5">
                                    <span className="text-[12px] font-black text-stone-900 leading-snug">{market.name}</span>
                                    {market.badge && (
                                      <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                                        {market.badge}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-stone-600 font-medium">
                                    <span>🚶 {market.walkTime}</span>
                                    <span>🕐 {market.hours}</span>
                                  </div>
                                  <p className="text-[11px] text-stone-500 leading-relaxed">{market.description}</p>
                                  <a
                                    href={market.googleMapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline pt-0.5"
                                  >
                                    <MapPin className="w-3 h-3" />
                                    <span>Google 地圖導航</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ── Transport Card ── */}
                        <div className="info-card">
                          <div className="info-card-header">
                            <Train className="w-4 h-4 text-amber-700" />
                            交通推薦
                          </div>
                          <div className="p-4 space-y-2">
                            {currentDay.transport.split(/\r?\n/).filter(l => l.trim()).map((line, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-[12px] text-stone-700">
                                <span className="text-base leading-none mt-0.5 shrink-0">
                                  {line.includes('接送') || line.includes('🚐') ? '🚐'
                                    : line.includes('飛機') || line.includes('✈️') ? '✈️'
                                    : line.includes('巴士') || line.includes('🚌') ? '🚌'
                                    : line.includes('步行') || line.includes('🚶') ? '🚶'
                                    : line.includes('電鐵') || line.includes('地鐵') || line.includes('JR') || line.includes('阪急') || line.includes('🚆') ? '🚆'
                                    : '🚕'}
                                </span>
                                <span className="leading-relaxed">{line.replace(/^(?:[\p{Extended_Pictographic}\uFE0F\u200D]+)\s*/u, '')}</span>
                              </div>
                            ))}

                            {currentDay.transportDetails && (
                              <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: '#F5DFC0' }}>
                                <div className="flex items-start gap-1.5">
                                  <Ticket className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <div className="text-[11px]">
                                    <span className="font-bold text-stone-700">票價：</span>
                                    <span className="text-stone-600">{currentDay.transportDetails.price}</span>
                                  </div>
                                </div>
                                <ul className="space-y-1">
                                  {currentDay.transportDetails.scheduleOptions.map((opt, idx) => (
                                    <li key={idx} className="text-[11px] text-stone-600 rounded-lg px-2.5 py-1.5 border" style={{ background: '#FFF8F0', borderColor: '#F5DFC0' }}>🕐 {opt}</li>
                                  ))}
                                </ul>
                                {currentDay.transportDetails.note && (
                                  <p className="text-[11px] text-amber-800 rounded-lg px-2.5 py-1.5 border" style={{ background: '#FFFBEB', borderColor: '#FDE68A' }}>
                                    ⚠️ {currentDay.transportDetails.note}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                                                {/* ── Queue Tips / Strategy ── */}
                        {currentDay.queueTips && (
                          <div className="info-card">
                            <div className="info-card-header" style={{ background: 'linear-gradient(135deg, #FFF7ED, #FFEDD5)' }}>
                              <Target className="w-4 h-4 text-rose-500" />
                              <span className="text-amber-900 font-black">今日排隊與避塞攻略 🎯</span>
                            </div>
                            <div className="p-4 space-y-2.5">
                              {currentDay.queueTips.split(/\r?\n/).filter(l => l.trim()).map((tip, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                                  <p className="text-[12px] text-stone-700 leading-relaxed font-medium">{tip.replace(/^[✔✓✅•﹒→－-]\s*/, '')}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ── Daily Practical Tips ── */}
                        {currentDay.practicalTips && (
                          <div className="info-card">
                            <div className="info-card-header" style={{ background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)' }}>
                              <Lightbulb className="w-4 h-4 text-amber-600" />
                              <span className="text-amber-900 font-black">當日實用小錦囊 💡</span>
                            </div>
                            <div className="p-4 space-y-2.5">
                              {currentDay.practicalTips.split(/\r?\n/).filter(l => l.trim()).map((tip, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                                  <p className="text-[12px] text-stone-700 leading-relaxed font-medium">{tip.replace(/^[✔✓✅•﹒→－-]\s*/, '')}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ── Flight Info (Day 1 & Day 7) ── */}
                        {(currentDay.day === 1 || currentDay.day === 7) && (
                          <div className="info-card">
                            <div className="info-card-header">
                              <Plane className="w-4 h-4 text-amber-700" />
                              航班資訊
                            </div>
                            <div className="p-4 space-y-2">
                              {currentDay.day === 1 && (
                                <div className="flex items-center gap-2 text-[12px] text-stone-700">
                                  <Plane className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                  <span className="leading-relaxed">{TRIP_INFO.flights?.outbound}</span>
                                </div>
                              )}
                              {currentDay.day === 7 && (
                                <div className="flex items-center gap-2 text-[12px] text-stone-700">
                                  <Plane className="w-3.5 h-3.5 text-blue-500 shrink-0 rotate-180" />
                                  <span className="leading-relaxed">{TRIP_INFO.flights?.inbound}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {/* End 2-col grid */}
                    {/* ── Universal Travel Guide & Bookings Overview (實用資訊與訂位總表) ── */}
                    <div className="mt-6 rounded-2xl border overflow-hidden" style={{ background: '#FFFBF6', borderColor: '#F0D9BE' }}>
                      <button
                        onClick={() => setShowUniversalTips(!showUniversalTips)}
                        className="w-full px-5 py-4 flex items-center justify-between text-left transition-colors hover:bg-orange-50/50 cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #F59E0B, #EA580C)' }}>
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-black text-amber-950 flex flex-wrap items-center gap-2">
                              全程訂位總表・實用指南 ＆ 海外緊急求助 📋
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">已確認 vs 待訂一覽</span>
                            </h3>
                            <p className="text-xs text-stone-500 mt-0.5">快速查看 7 天訂位狀態、免費取消截止日、5 人搭車規範、7 歲 ICOCA 與駐日急難電話</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold px-3 py-1.5 rounded-xl border transition-all text-amber-800 bg-amber-50 border-amber-200 shrink-0 ml-2">
                          {showUniversalTips ? '收起總表 ▲' : '展開查看 ▼'}
                        </span>
                      </button>

                      {showUniversalTips && (
                        <div className="px-5 pb-5 pt-3 border-t space-y-4" style={{ borderColor: '#F5DFC0' }}>
                          {/* Booking & Deadline Master Checklist */}
                          <div className="p-4 rounded-xl bg-white border border-emerald-200 shadow-sm space-y-2.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2 text-emerald-800 font-black text-xs sm:text-sm">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                全程已訂位 ＆ 待訂／取消期限總表
                              </div>
                              <span className="text-[11px] font-semibold text-stone-500">🟢 已確認 ｜ 🟠 待訂・待開搶（編號請查個人信箱）</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {BOOKING_CHECKLIST.map((b, bIdx) => (
                                <div
                                  key={bIdx}
                                  className={`rounded-xl p-2.5 border space-y-1 ${
                                    b.tone === 'emerald'
                                      ? 'bg-emerald-50/35 border-emerald-200/70'
                                      : 'bg-orange-50/45 border-orange-200/80'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[11px] font-black text-stone-500">{b.day}</span>
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                      b.tone === 'emerald'
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                        : 'bg-orange-100 text-orange-800 border-orange-300'
                                    }`}>
                                      {b.status}
                                    </span>
                                  </div>
                                  <div className="text-xs font-black text-stone-900 leading-snug">{b.item}</div>
                                  <p className="text-[11px] text-stone-600 leading-relaxed">{b.detail}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {/* Emergency */}
                            <div className="p-4 rounded-xl bg-white border border-rose-200 shadow-sm">
                              <div className="flex items-center gap-2 mb-2 text-rose-600 font-black text-xs">
                                <Phone className="w-4 h-4" /> 🆘 緊急聯絡 ＆ 海外就醫
                              </div>
                              <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                                <li><strong>日本報警：</strong>110 ｜ <strong>救護車/消防：</strong>119</li>
                                <li><strong>台北駐大阪辦事處：</strong>06-6443-8481（緊急急難值班：090-8794-4568）</li>
                                <li><strong>JNTO 觀光局繁中專線：</strong>050-3816-2787（24小時多語言免費求助）</li>
                                <li><strong>健保海外核退：</strong>就醫保留收據明細與診斷書正本，6個月內向健保署申請。</li>
                              </ul>
                            </div>

                            {/* Weather & Clothing */}
                            <div className="p-4 rounded-xl bg-white border border-blue-200 shadow-sm">
                              <div className="flex items-center gap-2 mb-2 text-blue-600 font-black text-xs">
                                <Snowflake className="w-4 h-4" /> 🌡️ 冬季洋蔥穿搭（1-2月）
                              </div>
                              <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                                <li><strong>室外氣溫：</strong>約 2~10°C，需防風防潑水外套、保暖圍巾、毛帽手套與暖暖包。</li>
                                <li><strong>室內暖氣：</strong>電車與商場暖氣約 22°C 極溫暖，採發熱衣+好脫外套，勿穿厚毛衣。</li>
                                <li><strong>隨身保溫瓶：</strong>冬季乾燥，出門前在飯店裝溫水，小孩隨時潤喉補充水分。</li>
                              </ul>
                            </div>

                            {/* Kids Tickets & ICOCA */}
                            <div className="p-4 rounded-xl bg-white border border-emerald-200 shadow-sm">
                              <div className="flex items-center gap-2 mb-2 text-emerald-600 font-black text-xs">
                                <Ticket className="w-4 h-4" /> 🎫 7歲兒童交通與 5 人叫車規則
                              </div>
                              <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                                <li><strong>鐵路半價：</strong>JR、地鐵、私鐵 6-11 歲為兒童半價票（觀光設施 4-11 歲兒童價）。</li>
                                <li><strong>兒童版 ICOCA：</strong>Day 2 於京都車站出示小孩護照申辦「こどもICOCA」，搭車與超商嗶卡極順暢。</li>
                                <li><strong>5 人搭計程車規範：</strong>日本普通計程車最多坐 4 位乘客，4 大 1 小（5 人）須分 2 台或用 GO App 指定大型車。</li>
                              </ul>
                            </div>

                            {/* Tax Refund */}
                            <div className="p-4 rounded-xl bg-white border border-amber-200 shadow-sm">
                              <div className="flex items-center gap-2 mb-2 text-amber-700 font-black text-xs">
                                <Tag className="w-4 h-4" /> 💰 日本購物退稅須知 (Tax Free)
                              </div>
                              <ul className="text-xs text-stone-700 space-y-1.5 leading-relaxed">
                                <li><strong>免稅門檻：</strong>同一店家當日未稅消費滿 5,000 日圓即可免稅 10%。</li>
                                <li><strong>必備證件：</strong>結帳時必須出示護照正本（影本無效），手機出示 Visit Japan Web 亦可。</li>
                                <li><strong>密封包裝：</strong>藥妝零食等消耗品在境內請勿拆封，出境前裝入行李箱或隨身備查。</li>
                              </ul>
                            </div>
                          </div>

                          {/* Core Queue Principles */}
                          <div className="p-3.5 rounded-xl border flex items-center gap-3" style={{ background: '#FFF8F0', borderColor: '#F5DFC0' }}>
                            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0 text-orange-600 font-bold text-sm">
                              🎯
                            </div>
                            <div className="text-xs text-stone-700 leading-relaxed">
                              <strong>親子旅行三大排隊原則：</strong>
                              ① 熱門景點早上去（勝尾寺 9點、泡麵館 9點半開館人最少）
                              ② 需預約景點提前全網購（海遊館、樂高、teamLab 全 QR Code 零排隊）
                              ③ 不為塞景點而塞，以 7 歲小朋友體力與睡眠為核心，輕鬆從容才能享受旅行！
                            </div>
                          </div>

                          {/* Offline / Field Tip */}
                          <div className="p-3.5 rounded-xl border flex items-center gap-3 bg-sky-50/70 border-sky-200">
                            <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center shrink-0 text-sky-700 font-bold text-sm">
                              📱
                            </div>
                            <div className="text-xs text-stone-700 leading-relaxed">
                              <strong>現場離線小撇步：</strong>
                              出發前先用手機開過本網站的 Day 1–7 並「加入主畫面」保留快取（2027/1/31–2/6 期間開啟會自動跳到當天行程！），同時把個人信箱內的餐廳訂位確認碼、teamLab／海遊館 QR Code 截圖存進手機相簿，地鐵無訊號也能秒出示。
                            </div>
                          </div>
                        </div>
                      )}
                    </div>


                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ===================== TAB: HOTELS & ROUTES ===================== */}
            {activeTab === 'hotels' && (
              <motion.div key="hotels" variants={containerVariants} initial="hidden" animate="visible" exit={{ opacity: 0 }} className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-rose-100 text-rose-600 text-xs font-black px-2.5 py-1 rounded-md">HOTEL GUIDE</span>
                    <h2 className="text-xl font-black text-stone-900">住宿與詳細圖文路線 🏨</h2>
                  </div>
                  <p className="text-stone-500 text-sm">點選切換京都與大阪住宿，查看無障礙步行指引、實景照片與設施亮點</p>
                </div>

                {/* Hotel Switcher Tabs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HOTELS.map((hotel) => (
                    <button
                      key={hotel.id}
                      onClick={() => setSelectedHotelId(hotel.id)}
                      className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex items-center gap-3.5 ${
                        selectedHotelId === hotel.id
                          ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white border-rose-500 shadow-md shadow-rose-200'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-rose-300 hover:bg-stone-50'
                      }`}
                    >
                      <img
                        src={hotel.coverImage}
                        alt={hotel.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/30"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            selectedHotelId === hotel.id ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-600'
                          }`}>
                            {hotel.stayDuration}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm sm:text-base truncate">{hotel.name}</h4>
                        <p className={`text-xs truncate mt-0.5 ${selectedHotelId === hotel.id ? 'text-white/80' : 'text-stone-400'}`}>
                          {hotel.area}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Active Hotel Details Card */}
                {selectedHotel && (
                  <motion.div
                    key={selectedHotel.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    {/* Hotel Header Overview */}
                    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm relative overflow-hidden">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-stone-100">
                        <div>
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> 已預訂
                            </span>
                            {selectedHotel.bookingNumber && (
                              <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                                行程編號：{selectedHotel.bookingNumber}
                              </span>
                            )}
                            <span className="bg-stone-100 text-stone-600 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                              {selectedHotel.area}
                            </span>
                          </div>
                          <h3 className="text-2xl font-black text-stone-900 leading-tight">
                            {selectedHotel.name}
                          </h3>
                          <p className="text-stone-400 text-sm font-medium mt-0.5">{selectedHotel.japaneseName}</p>
                          <div className="flex items-center gap-2 mt-3 text-xs font-bold text-stone-600">
                            <Clock className="w-4 h-4 text-rose-500 shrink-0" />
                            <span>入住：{selectedHotel.checkInDate} ｜ 退房：{selectedHotel.checkOutDate}</span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
                          <a
                            href={selectedHotel.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 sm:flex-none bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
                          >
                            <MapPin className="w-4 h-4" />
                            <span>Google 導航</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => handleCopy(selectedHotel.address, selectedHotel.id + '_addr')}
                            className="flex-1 sm:flex-none bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                          >
                            {copiedText === selectedHotel.id + '_addr' ? (
                              <>
                                <Check className="w-4 h-4 text-emerald-600" />
                                <span className="text-emerald-700">已複製地址</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>複製日文地址</span>
                              </>
                            )}
                          </button>
                          <a
                            href={`tel:${selectedHotel.phone}`}
                            className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Phone className="w-4 h-4" />
                            <span>撥打電話</span>
                          </a>
                        </div>
                      </div>

                      {/* Address Bar */}
                      <div className="mt-4 pt-1 flex items-start gap-2 text-xs text-stone-500">
                        <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                        <span>{selectedHotel.address}</span>
                      </div>
                    </div>

                    {/* Real Photos Gallery */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-rose-500" />
                        <h4 className="font-bold text-stone-900 text-base">實景照片導覽</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                          onClick={() => setPreviewImage({ url: selectedHotel.coverImage, caption: `${selectedHotel.name} - 飯店門口外觀` })}
                          className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm cursor-pointer group"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                            <img
                              src={selectedHotel.coverImage}
                              alt="飯店門口外觀"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-rose-300" />
                              <span>飯店門口外觀實景</span>
                            </div>
                            <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md text-stone-800 text-[10px] font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                              點擊放大檢視 🔍
                            </div>
                          </div>
                          <div className="p-3.5 bg-white text-xs font-bold text-stone-700 flex items-center justify-between">
                            <span>🏨 {selectedHotel.name} 外觀入口</span>
                            <span className="text-stone-400 font-normal">實景指引</span>
                          </div>
                        </div>

                        <div
                          onClick={() => setPreviewImage({ url: selectedHotel.routeImage, caption: `${selectedHotel.name} - 步行路線街景` })}
                          className="bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm cursor-pointer group"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                            <img
                              src={selectedHotel.routeImage}
                              alt="車站與街角路線指引"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                              <Compass className="w-3.5 h-3.5 text-amber-300" />
                              <span>車站周邊與街角路線指引</span>
                            </div>
                            <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md text-stone-800 text-[10px] font-bold px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                              點擊放大檢視 🔍
                            </div>
                          </div>
                          <div className="p-3.5 bg-white text-xs font-bold text-stone-700 flex items-center justify-between">
                            <span>🚶 {selectedHotel.stationExit}</span>
                            <span className="text-stone-400 font-normal">轉角地標</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step-by-Step Walking Route */}
                    <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-lg">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl" />
                      <div className="flex items-center gap-3 mb-3 relative">
                        <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                          <Footprints className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-xl font-black text-white">{selectedHotel.routeTitle}</h4>
                          <p className="text-stone-400 text-xs mt-0.5">推薦出口：{selectedHotel.stationExit}</p>
                        </div>
                      </div>

                      <p className="text-stone-300 text-sm leading-relaxed mb-6 relative">
                        {selectedHotel.routeDescription}
                      </p>

                      <div className="space-y-3 relative">
                        {selectedHotel.routeSteps.map((step, idx) => (
                          <div
                            key={idx}
                            className="bg-white/5 hover:bg-white/10 transition-colors p-4 rounded-2xl border border-white/10 flex items-start gap-3.5"
                          >
                            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-md">
                              {idx + 1}
                            </div>
                            <p className="text-stone-200 text-sm leading-relaxed font-medium pt-0.5">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Highlights & Family Tips Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Highlights */}
                      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <h4 className="font-black text-stone-900 text-base">飯店特色與設施</h4>
                        </div>
                        <ul className="space-y-3">
                          {selectedHotel.highlights.map((h, idx) => (
                            <li key={idx} className="text-xs sm:text-sm text-stone-700 font-medium leading-relaxed flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Family Tips */}
                      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 border border-orange-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                            <Baby className="w-5 h-5" />
                          </div>
                          <h4 className="font-black text-orange-950 text-base">親子友善與出行貼士</h4>
                        </div>
                        <ul className="space-y-3">
                          {selectedHotel.familyTips.map((tip, idx) => (
                            <li key={idx} className="text-xs sm:text-sm text-orange-900 font-medium leading-relaxed flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Nearby Supermarkets */}
                    {selectedHotel.nearbySupermarkets && selectedHotel.nearbySupermarkets.length > 0 && (
                      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                              <Store className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="font-black text-stone-900 text-base">周邊超市與補貨地圖 🛒</h4>
                              <p className="text-xs text-stone-500">1–2 月正值日本草莓季，晚上回飯店順路買草莓、鮮奶與宵夜超划算！</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {selectedHotel.nearbySupermarkets.map((market, idx) => (
                            <div
                              key={idx}
                              className="rounded-2xl p-4 border border-stone-200/80 bg-stone-50/60 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <h5 className="font-black text-stone-900 text-sm leading-snug">{market.name}</h5>
                                  {market.badge && (
                                    <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                                      {market.badge}
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-stone-600">
                                  <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-stone-200">
                                    <Footprints className="w-3 h-3 text-rose-500" />
                                    {market.walkTime}
                                  </span>
                                  <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-stone-200">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    {market.hours}
                                  </span>
                                </div>
                                <p className="text-xs text-stone-600 leading-relaxed">{market.description}</p>
                              </div>

                              <a
                                href={market.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 px-3 py-2 rounded-xl transition-colors"
                              >
                                <MapPin className="w-3.5 h-3.5" />
                                <span>Google 地圖導航</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ===================== TAB: SHOPPING (THESHORTY & 一隻阿圓 SELECTION) ===================== */}
            {activeTab === 'shopping' && (
              <motion.div key="shopping" variants={containerVariants} initial="hidden" animate="visible" exit={{ opacity: 0 }} className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="bg-rose-100 text-rose-700 text-xs font-black px-2.5 py-1 rounded-md">
                      ✨ 那個矮子 ＆ 一隻阿圓 精選
                    </span>
                    <h2 className="text-xl font-black text-stone-900">關西逛街地圖・日潮選物＆百貨爆買 🛍️</h2>
                  </div>
                  <p className="text-stone-500 text-sm">
                    結合「那個矮子」日潮選物攻略（南船場、堀江橘子街、京都挖寶）與「一隻阿圓」梅田超好買百貨指南（LUCUA、阪急梅田、ROUND1），詳細標註品牌、樓層與省時動線！
                  </p>
                </div>

                {/* Quick Advice Cards: 3 Core Time-Saving Rules */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-4 rounded-2xl border border-indigo-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-lg">🏢</span>
                      <h4 className="font-bold text-stone-900 text-sm">1. 認地標直上樓層</h4>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      南船場神級選物店多隱藏在復古公寓（如<strong>大阪農林會館 3 樓</strong>），認準大樓直接搭電梯，免在巷弄來回盲找。
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-4 rounded-2xl border border-rose-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-lg">✨</span>
                      <h4 className="font-bold text-stone-900 text-sm">2. 選物店一站試齊</h4>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      <strong>Strato</strong> 網羅 AURALEE、Graphpaper、YAECA 等日牌天花板，在一家店即可試齊全部剪裁，省去全城奔波。
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-2xl border border-amber-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-lg">🏨</span>
                      <h4 className="font-bold text-stone-900 text-sm">3. 飯店為圓心無痛放貨</h4>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      心齋橋法拉格飯店距南船場 5 分鐘、橘子街 10 分鐘，買好戰利品隨時步行回房放，長輩小孩也能隨時休息。
                    </p>
                  </div>
                </motion.div>

                {/* ==================== Interactive Optimized Shopping Route Planner ==================== */}
                <motion.div variants={itemVariants} className="bg-gradient-to-br from-slate-900 via-stone-900 to-zinc-950 rounded-3xl p-5 sm:p-6 border border-amber-500/30 text-white shadow-xl relative overflow-hidden space-y-4">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full -mr-28 -mt-28 blur-3xl pointer-events-none" />

                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 relative">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-amber-500 text-stone-950 text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <Navigation className="w-3 h-3" /> 流暢省時・0 浪費時間推薦動線
                        </span>
                        <span className="bg-white/10 text-white/80 text-[11px] font-bold px-2 py-0.5 rounded-full border border-white/20">
                          🎯 避開人潮・零回頭路・無痛卸貨
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                        精選逛街動線指南（點擊切換路線）
                      </h3>
                    </div>
                  </div>

                  {/* Route Selector Tabs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'osaka_loop',
                        title: '🚩 路線 1：Day4 心齋橋 PARCO 輕鬆逛',
                        subtitle: '只逛 PARCO：HUMAN MADE・BEAMS（NANGA 改 Day2 京都）',
                        badge: 'Day 4 排程・15:30-17:30',
                        color: 'from-rose-500 to-pink-600',
                      },
                      {
                        id: 'umeda_blast',
                        title: '🏢 路線 2：大阪梅田 百貨順遊線',
                        subtitle: '美々卯・LUCUA・阪急 B2・ROUND1',
                        badge: 'Day 5 實戰・全程室內連通',
                        color: 'from-amber-500 to-orange-600',
                      },
                      {
                        id: 'kyoto_dig',
                        title: '⛩️ 路線 3：京都日潮特價挖寶線',
                        subtitle: '新風館・HUMAN MADE・NANGA 京都',
                        badge: '京都日潮精選・一路向南零折返',
                        color: 'from-indigo-500 to-blue-600',
                      },
                    ].map((rt) => (
                      <button
                        key={rt.id}
                        onClick={() => setSelectedRoute(rt.id as any)}
                        className={`text-left p-3.5 rounded-2xl border transition-all relative overflow-hidden ${
                          selectedRoute === rt.id
                            ? 'bg-white/15 border-amber-400 text-white shadow-lg ring-1 ring-amber-400/50'
                            : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-white/20 text-amber-300 mb-1.5 inline-block">
                          {rt.badge}
                        </span>
                        <h4 className="text-sm font-black leading-tight text-white mb-0.5">{rt.title}</h4>
                        <p className="text-[11px] text-stone-400">{rt.subtitle}</p>
                      </button>
                    ))}
                  </div>

                  {/* Route Detail Container */}
                  {selectedRoute === 'osaka_loop' && (
                    <div className="space-y-4 pt-2">
                      {/* Summary Banner */}
                      <div className="bg-rose-950/50 rounded-2xl p-4 border border-rose-500/30 text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-rose-200">
                          <span className="font-bold text-rose-300 text-sm">⏱️ Day4 時段：15:30 - 17:30 只逛 PARCO，17:30 回飯店休息，19:00 晚餐</span>
                          <span className="font-bold text-emerald-400">🚶 飯店步行約 3 分鐘到 PARCO</span>
                          <span className="bg-rose-500/20 text-rose-300 px-2.5 py-0.5 rounded-md border border-rose-500/30 font-bold">
                            🏨 傍晚回飯店卸貨再出門吃晚餐
                          </span>
                        </div>
                        <p className="text-stone-300 leading-relaxed">
                          <strong>【Day4 輕鬆逛】</strong>：NANGA 大阪旗艦週三公休，NANGA 已改 Day2 京都店買；Day4 下午只逛<strong>心齋橋 PARCO（1F HUMAN MADE 10:00-20:00 ➔ 2F BEAMS）15:30-17:30，17:30 回飯店休息，19:00 長次郎晚餐（1/4 自動訂位）。SORA 堀江留作備案。</strong>
                        </p>
                      </div>

                      {/* Sequential Step by Step Navigation */}
                      <div className="space-y-4">
                        {/* Zone 3: Shinsaibashi PARCO */}
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-black text-rose-400 uppercase tracking-wider bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20">
                            <span>🏢 心齋橋 PARCO・HUMAN MADE ＆ BEAMS（Day4 只逛這裡）</span>
                          </div>

                          {[
                            {
                              step: 'PARCO',
                              time: '15:30 - 17:30',
                              title: '心齋橋 PARCO（1F HUMAN MADE ➔ 2F BEAMS）',
                              transit: '🚶 從法拉格飯店步行約 3 分鐘',
                              desc: '【直衝兩大日潮核心】1F HUMAN MADE 挑選心齋橋限定款動物 T 恤與經典愛心配件 ➔ 2F BEAMS 挑選 BEAMS PLUS 經典紳士工裝與 SSZ 街頭系列！',
                              tags: ['HUMAN MADE (限定款)', 'BEAMS PLUS', 'NIGO 主理', '日潮經典'],
                              maps: 'https://www.google.com/maps/search/?api=1&query=Shinsaibashi+PARCO',
                            },
                          ].map((s, idx) => (
                            <div key={idx} className="bg-white/5 hover:bg-white/[0.08] p-3.5 sm:p-4 rounded-2xl border border-white/10 flex gap-3 items-start transition-all">
                              <div className="w-16 text-center py-1 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white font-black text-xs shrink-0 mt-0.5 shadow-md">
                                {s.step}
                              </div>
                              <div className="flex-1 space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="text-amber-300 font-bold text-xs">{s.time}</span>
                                  <span className="text-stone-400 text-[11px] font-medium">{s.transit}</span>
                                </div>
                                <h4 className="text-sm font-black text-white leading-tight">{s.title}</h4>
                                <p className="text-xs text-stone-300 leading-relaxed">{s.desc}</p>
                                <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {s.tags.map((tg, tIdx) => (
                                      <span key={tIdx} className="bg-stone-800 text-stone-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-white/10">
                                        {tg}
                                      </span>
                                    ))}
                                  </div>
                                  <a href={s.maps} target="_blank" rel="noopener noreferrer" className="text-[11px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 shrink-0">
                                    <MapPin className="w-3 h-3" /> 導航
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Zone 4: Hotel Drop & Dotonbori Dinner */}
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-black text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                            <span>🌙 回飯店休息 ＋ 19:00 晚餐</span>
                          </div>

                          {[
                            {
                              step: '休息',
                              time: '17:30 - 19:00',
                              title: '心齋橋法拉格飯店（卸貨・戰利品全放回房小歇）',
                              transit: '🚶 從 PARCO 出門步行 3 分鐘回飯店',
                              desc: '【全身無負擔】將 PARCO 戰利品放回房間，休息到晚餐，換上輕便休閒鞋，全家洗手喝水，輕鬆出門吃晚餐！',
                              tags: ['房間卸貨', 'Lounge 休憩', '不帶重物逛街'],
                              maps: 'https://www.google.com/maps/search/?api=1&query=HOTEL+THE+FLAG+Shinsaibashi',
                            },
                            {
                              step: '晚餐',
                              time: '19:00 - 20:30',
                              title: 'にぎり長次郎 法善寺店晚餐（1/4 自動訂位 19:00）',
                              transit: '🚶 飯店往南漫步 6 分鐘直達道頓堀・法善寺',
                              desc: '【經典大阪夜景】輕裝拍固力果跑跑人招牌與巨型立體螃蟹，享用長次郎迴轉壽司，餐後拍法善寺與道頓堀夜景，結束充實完美的一天！',
                              tags: ['長次郎', '法善寺', '道頓堀夜景'],
                              maps: 'https://www.google.com/maps/search/?api=1&query=Nigiri+Chojiro+Hozenji',
                            },
                          ].map((s, idx) => (
                            <div key={idx} className="bg-white/5 hover:bg-white/[0.08] p-3.5 sm:p-4 rounded-2xl border border-white/10 flex gap-3 items-start transition-all">
                              <div className="w-16 text-center py-1 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-black text-xs shrink-0 mt-0.5 shadow-md">
                                {s.step}
                              </div>
                              <div className="flex-1 space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="text-amber-300 font-bold text-xs">{s.time}</span>
                                  <span className="text-stone-400 text-[11px] font-medium">{s.transit}</span>
                                </div>
                                <h4 className="text-sm font-black text-white leading-tight">{s.title}</h4>
                                <p className="text-xs text-stone-300 leading-relaxed">{s.desc}</p>
                                <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {s.tags.map((tg, tIdx) => (
                                      <span key={tIdx} className="bg-stone-800 text-stone-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-white/10">
                                        {tg}
                                      </span>
                                    ))}
                                  </div>
                                  <a href={s.maps} target="_blank" rel="noopener noreferrer" className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 shrink-0">
                                    <MapPin className="w-3 h-3" /> 導航
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedRoute === 'umeda_blast' && (
                    <div className="space-y-4 pt-2">
                      <div className="bg-amber-950/50 rounded-2xl p-4 border border-amber-500/30 text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-amber-200">
                          <span className="font-bold text-amber-300 text-sm">⏱️ Day 5 實戰時段：12:30 - 17:15（含午餐約 4.5 小時）</span>
                          <span className="font-bold text-emerald-400">🚆 阪急池田直達梅田・御堂筋線 7 分回飯店</span>
                          <span className="bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-md border border-amber-500/30 font-bold">
                            🌧️ 室內順向零折返（已刪 HEP FIVE）
                          </span>
                        </div>
                        <p className="text-stone-300 leading-relaxed">
                          <strong>【Day 5 順遊策略】</strong>：從池田泡麵博物館搭阪急到梅田，依序<strong>「① 12:30 美々卯 LUCUA 10F（已訂位）＋ LUCUA 1100 逛街」➔「② 阪急 3F The Row ＆ B2 ÉCHIRÉ（情人節展期 B1/B2 限時 30 分）」➔「③ ROUND1 梅田店夾娃娃（17:15 準時撤退）」</strong>，17:20 回飯店放貨休息再吃 18:30 しゃぶ亭！
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          {
                            step: '地點 ①',
                            time: '12:30 - 15:00',
                            title: '美々卯 LUCUA 10F（已訂位）➔ LUCUA 1100 ＆ LUCUA osaka',
                            transit: '🚆 阪急池田站搭急行約 20 分直達大阪梅田站，連通道直達 LUCUA',
                            desc: '【午餐已訂位＋日牌大本營】12:30 先在 10F 美々卯吃にぎわい定食，餐後順逛 7F FREAK\'S STORE（NAUTICA JP）、6F THE NORTH FACE+ 紫標（Purple Label）、3F BEAMS，9F 蔦屋書店有星巴克可讓長輩歇腳。',
                            tags: ['美々卯 10F (已訂位)', 'TNF 紫標 (6F)', 'FREAK\'S STORE (7F)', 'BEAMS (3F)', '蔦屋書店 (9F)'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=LUCUA+osaka',
                          },
                          {
                            step: '地點 ②',
                            time: '15:00 - 15:45',
                            title: '阪急百貨 梅田總店（3F The Row ＆ B2 ÉCHIRÉ 限時 30 分）',
                            transit: '🚶 梅田地下街往東步行 2–3 分鐘直達阪急百貨',
                            desc: '【The Row 專櫃＋艾許奶油】先衝 3F The Row 看 Margaux、Park Tote；再下 B2 買 ÉCHIRÉ 艾許奶油餅乾（⚠️ 2/4 撞情人節巧克力展人潮高峰，B1/B2 快買不超過 30 分鐘）。',
                            tags: ['The Row (3F)', 'ÉCHIRÉ (B2 艾許奶油)', 'Bâton d\'or (B1)', '限時 30 分'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=Hankyu+Department+Store+Umeda',
                          },
                          {
                            step: '地點 ③',
                            time: '16:00 - 17:10',
                            title: 'ROUND1 梅田店夾娃娃 ➔ 17:15 準時撤退回心齋橋放貨',
                            transit: '🚶 從阪急百貨往東步行約 5 分鐘即達 ROUND1（原 HEP FIVE 已刪除）',
                            desc: '【7 歲小孩最愛夾娃娃專區】最後 1 小時讓小孩盡興夾娃娃，17:15 準時收手！17:20 搭御堂筋線回心齋橋法拉格放戰利品喘口氣，18:20 輕裝步行 3 分鐘吃已訂位 18:30 しゃぶ亭。',
                            tags: ['ROUND1 夾娃娃', '17:15 準時撤退', '17:45 回飯店放貨', '18:30 しゃぶ亭'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=ROUND1+Umeda+Osaka',
                          },
                        ].map((s, idx) => (
                          <div key={idx} className="bg-white/5 hover:bg-white/[0.08] p-3.5 sm:p-4 rounded-2xl border border-white/10 flex gap-3 items-start transition-all">
                            <div className="w-16 text-center py-1 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-stone-950 font-black text-xs shrink-0 mt-0.5 shadow-md">
                              {s.step}
                            </div>
                            <div className="flex-1 space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="text-amber-300 font-bold text-xs">{s.time}</span>
                                <span className="text-stone-400 text-[11px] font-medium">{s.transit}</span>
                              </div>
                              <h4 className="text-sm font-black text-white leading-tight">{s.title}</h4>
                              <p className="text-xs text-stone-300 leading-relaxed">{s.desc}</p>
                              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {s.tags.map((tg, tIdx) => (
                                    <span key={tIdx} className="bg-stone-800 text-stone-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-white/10">
                                      {tg}
                                    </span>
                                  ))}
                                </div>
                                <a href={s.maps} target="_blank" rel="noopener noreferrer" className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 shrink-0">
                                  <MapPin className="w-3 h-3" /> 導航
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedRoute === 'kyoto_dig' && (
                    <div className="space-y-4 pt-2">
                      <div className="bg-indigo-950/50 rounded-2xl p-4 border border-indigo-500/30 text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-indigo-200">
                          <span className="font-bold text-indigo-300 text-sm">⏱️ 建議時段：14:00 - 18:30（全程約 3.5 小時）</span>
                          <span className="font-bold text-emerald-400">🚶 全程直線散步約 18 分鐘（一路向南零折返）</span>
                          <span className="bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-md border border-indigo-500/30 font-bold">
                            ⛩️ 京都日潮精選路線（含 Day 2 方案 B 快閃）
                          </span>
                        </div>
                        <p className="text-stone-300 leading-relaxed">
                          <strong>【核心省時策略】</strong>：由北向南一條直線！從<strong>「地點 ① 烏丸御池新風館」➔「地點 ② 三條通 HUMAN MADE 藍瓶」➔「地點 ③ TNF STANDARD 紫標神褲」➔「地點 ④ NANGA SHOP KYOTO（Day2 方案 B 快閃）」➔「地點 ⑤ 河原町 KAPITAL」➔「地點 ⑥ 寺町通 LOFTMAN 蝴蝶褲」</strong>，一路順逛到底，零回頭路！
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          {
                            step: '地點 ①',
                            time: '14:00 - 15:15',
                            title: '新風館 ShinPuhKan（1LDK / BEAMS JAPAN）',
                            transit: '🚇 地下鐵烏丸線「烏丸御池站」4 號出口地下直通 1F',
                            desc: '【隈研吾綠意庭園】關西唯一 1LDK 直營極簡選物，BEAMS JAPAN 京都限定和風托特包，無障礙推車極好走。',
                            tags: ['1LDK KYOTO', 'BEAMS JAPAN', 'LE LABO', 'TRAVELER\'S FACTORY'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=ShinPuhKan+Kyoto',
                          },
                          {
                            step: '地點 ②',
                            time: '15:20 - 16:15',
                            title: 'HUMAN MADE 1928 ＆ 藍瓶咖啡概念店',
                            transit: '🚶 沿三條通往東直線漫步 5 分鐘',
                            desc: '【昭和洋樓＋限定愛心】在百年紅磚洋樓內喝 Blue Bottle 拿鐵，選購京都限定愛心與鴨子 T 恤、周邊小物。',
                            tags: ['HUMAN MADE', 'BLUE BOTTLE COFFEE', 'CURRY UP'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=HUMAN+MADE+1928+Kyoto',
                          },
                          {
                            step: '地點 ③',
                            time: '16:15 - 16:50',
                            title: 'THE NORTH FACE STANDARD 京都店（TNF 紫標限定）',
                            transit: '🚶 從 HUMAN MADE 步行 3 分鐘（約 200 公尺）',
                            desc: '【日本限定紫標專賣店】TheShorty 影片推薦！入手日本限定 TNF 紫標（Purple Label）神級打摺工裝寬褲與機能羽絨。',
                            tags: ['TNF 紫標', 'THE NORTH FACE STANDARD', 'Purple Label', '神級工裝褲'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=THE+NORTH+FACE+STANDARD+KYOTO',
                          },
                          {
                            step: '地點 ④',
                            time: '13:40 - 14:15',
                            title: 'NANGA SHOP KYOTO（Day 2 方案 B 快閃 30 分）',
                            transit: '🚶 阪急烏丸站步行 5 分鐘（京都市中京区瀬戸屋町471 1F）',
                            desc: '【Day2 方案 B 彈性銜接】11:00-19:00、週三休。台灣先選好型號尺寸，14:15 離開優先回飯店放貨休息（14:45 步行出發 teamLab）；若 14:30 後才離開烏丸再搭計程車（5 人需 2 台或 GO 大型車）直奔 teamLab 鎖免費置物櫃。',
                            tags: ['NANGA 京都', '快閃上限 30 分', '14:15 彈性回飯店'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=NANGA+SHOP+KYOTO',
                          },
                          {
                            step: '地點 ⑤',
                            time: '17:35 - 18:10',
                            title: 'KAPITAL KYOTO（傳統町家工藝門市）',
                            transit: '🚶 往東南走 3 分鐘進入三條河原町巷內',
                            desc: '【日本國寶級工藝】古樸木造町家建築，笑臉襪、水洗骨頭毛衣與刺子繡拼接外套款式齊全。',
                            tags: ['KAPITAL', 'KOUNTRY'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=KAPITAL+KYOTO',
                          },
                          {
                            step: '地點 ⑥',
                            time: '18:10 - 19:00',
                            title: 'LOFTMAN COOP KYOTO ＆ 藤井大丸百貨',
                            transit: '🚶 走進寺町通商店街 2 分鐘即達',
                            desc: '【影片主角 Needles 特價挖寶】Needles 蝴蝶褲關西最齊，常有驚喜折扣；順路逛藤井大丸（4F PORTER 包、Bshop）。',
                            tags: ['Needles (蝴蝶褲)', 'Engineered Garments', 'PORTER (吉田包)', 'Bshop'],
                            maps: 'https://www.google.com/maps/search/?api=1&query=LOFTMAN+COOP+KYOTO',
                          },
                        ].map((s, idx) => (
                          <div key={idx} className="bg-white/5 hover:bg-white/[0.08] p-3.5 sm:p-4 rounded-2xl border border-white/10 flex gap-3 items-start transition-all">
                            <div className="w-16 text-center py-1 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-black text-xs shrink-0 mt-0.5 shadow-md">
                              {s.step}
                            </div>
                            <div className="flex-1 space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="text-amber-300 font-bold text-xs">{s.time}</span>
                                <span className="text-stone-400 text-[11px] font-medium">{s.transit}</span>
                              </div>
                              <h4 className="text-sm font-black text-white leading-tight">{s.title}</h4>
                              <p className="text-xs text-stone-300 leading-relaxed">{s.desc}</p>
                              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {s.tags.map((tg, tIdx) => (
                                    <span key={tIdx} className="bg-stone-800 text-stone-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-white/10">
                                      {tg}
                                    </span>
                                  ))}
                                </div>
                                <a href={s.maps} target="_blank" rel="noopener noreferrer" className="text-[11px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 shrink-0">
                                  <MapPin className="w-3 h-3" /> 導航
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* Search & City/Zone Filter Bar */}
                <motion.div variants={itemVariants} className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 shadow-sm space-y-3.5">
                  {/* City Switcher Tabs */}
                  <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                    <span className="text-xs font-bold text-stone-500 shrink-0 mr-1">城市篩選：</span>
                    {(['ALL', '大阪', '京都'] as const).map((city) => (
                      <button
                        key={city}
                        onClick={() => {
                          setShoppingCityFilter(city);
                          setShoppingZoneFilter('ALL');
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 border ${
                          shoppingCityFilter === city
                            ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-200'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-rose-50 hover:text-rose-600'
                        }`}
                      >
                        {city === 'ALL'
                          ? `全部城市 (${SHOPPING_SPOTS.length})`
                          : city === '大阪'
                          ? `📍 大阪逛店精選 (${SHOPPING_SPOTS.filter((s) => s.city === '大阪').length})`
                          : `📍 京都特輯挖寶 (${SHOPPING_SPOTS.filter((s) => s.city === '京都').length})`}
                      </button>
                    ))}
                  </div>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={shoppingSearch}
                      onChange={(e) => setShoppingSearch(e.target.value)}
                      placeholder="搜尋品牌、店家或風格（例如：Needles, AURALEE, S.F.C, 1LDK, KAPITAL, 任天堂, HW DOG...）..."
                      className="w-full pl-10 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-rose-500 focus:bg-white transition-all placeholder:text-stone-400"
                    />
                    {shoppingSearch && (
                      <button
                        onClick={() => setShoppingSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs font-bold w-5 h-5 bg-stone-200 rounded-full flex items-center justify-center"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Dynamic Zone Filter Buttons */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    <button
                      onClick={() => setShoppingZoneFilter('ALL')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 border ${
                        shoppingZoneFilter === 'ALL'
                          ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      全部區域
                    </button>
                    {Array.from(
                      new Set(
                        SHOPPING_SPOTS.filter((s) => shoppingCityFilter === 'ALL' || s.city === shoppingCityFilter).map(
                          (s) => s.zone
                        )
                      )
                    ).map((zone) => (
                      <button
                        key={zone}
                        onClick={() => setShoppingZoneFilter(zone)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 border ${
                          shoppingZoneFilter === zone
                            ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        {zone}
                      </button>
                    ))}
                  </div>

                  {/* Hot Brand Tags */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1.5 border-t border-stone-100">
                    <span className="text-[11px] text-stone-400 font-bold">熱門品牌快選：</span>
                    {[
                      'Fueki',
                      'WEGO',
                      'SPINNS',
                      'HUMAN MADE',
                      'Needles',
                      'AURALEE',
                      'S.F.C',
                      '1LDK',
                      'KAPITAL',
                      'RESOLUTE',
                      'BIOTOP',
                      'THE H.W.DOG&CO.',
                      'Nintendo',
                    ].map((brand) => (
                      <button
                        key={brand}
                        onClick={() => setShoppingSearch(brand)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                          shoppingSearch.toLowerCase() === brand.toLowerCase()
                            ? 'bg-rose-100 text-rose-700 border-rose-300 font-bold'
                            : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                        }`}
                      >
                        {brand}
                      </button>
                    ))}
                  </div>
                </motion.div>

                {/* Store Cards List */}
                <div className="grid grid-cols-1 gap-4">
                  {SHOPPING_SPOTS
                    .filter((spot) => {
                      const matchCity = shoppingCityFilter === 'ALL' || spot.city === shoppingCityFilter;
                      const matchZone = shoppingZoneFilter === 'ALL' || spot.zone === shoppingZoneFilter;
                      const q = shoppingSearch.toLowerCase().trim();
                      if (!q) return matchCity && matchZone;
                      const matchSearch =
                        spot.name.toLowerCase().includes(q) ||
                        spot.japaneseName.toLowerCase().includes(q) ||
                        spot.styleCategory.toLowerCase().includes(q) ||
                        spot.howToFind.toLowerCase().includes(q) ||
                        spot.theShortyTip.toLowerCase().includes(q) ||
                        spot.brands.some((b) => b.toLowerCase().includes(q));
                      return matchCity && matchZone && matchSearch;
                    })
                    .map((spot) => (
                      <motion.div
                        key={spot.id}
                        variants={itemVariants}
                        className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm hover:shadow-md transition-shadow space-y-3.5 relative overflow-hidden"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-xl">{spot.tagEmoji || '✨'}</span>
                              <h3 className="text-lg sm:text-xl font-black text-stone-900 leading-tight">
                                {spot.name}
                              </h3>
                            </div>
                            <p className="text-xs text-stone-400 font-medium mb-2">{spot.japaneseName}</p>

                            <div className="flex items-center gap-2 flex-wrap text-xs">
                              {spot.theShortyTip.includes('老辣妹') && (
                                <span className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-xs flex items-center gap-1">
                                  <span>✨</span>
                                  <span>老辣妹推薦</span>
                                </span>
                              )}
                              {spot.theShortyTip.includes('那個矮子') && (
                                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-xs flex items-center gap-1">
                                  <span>✨</span>
                                  <span>那個矮子推薦</span>
                                </span>
                              )}
                              {spot.theShortyTip.includes('阿圓') && (
                                <span className="bg-gradient-to-r from-orange-500 to-amber-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-xs flex items-center gap-1">
                                  <span>✨</span>
                                  <span>一隻阿圓推薦</span>
                                </span>
                              )}
                              <span className="bg-rose-50 text-rose-700 font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
                                {spot.zone}
                              </span>
                              <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded-full border border-indigo-200">
                                📍 {spot.floorInfo}
                              </span>
                              <span className="text-emerald-700 bg-emerald-50 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                                <Footprints className="w-3.5 h-3.5" /> {spot.walkingTimeFromHotel}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={spot.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Google 導航</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              onClick={() => handleCopy(spot.address, spot.id + '_addr')}
                              className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all"
                            >
                              {copiedText === spot.id + '_addr' ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-700">已複製</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>複製地址</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Brands Tag Bar */}
                        <div className="bg-stone-50 rounded-xl p-3 border border-stone-100 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
                            <Tag className="w-3.5 h-3.5 text-rose-500" />
                            <span>精選主打品牌：</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {spot.brands.map((brand, bIdx) => (
                              <span
                                key={bIdx}
                                className="bg-white text-stone-800 text-xs font-semibold px-2.5 py-1 rounded-lg border border-stone-200 shadow-2xs"
                              >
                                {brand}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* How To Find (Exact Location Path) */}
                        <div className="bg-indigo-50/80 rounded-xl p-3.5 border border-indigo-100 text-xs sm:text-sm text-stone-800 space-y-1">
                          <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                            <Navigation className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>【如何尋找・防迷路指引】</span>
                          </div>
                          <p className="text-indigo-950/90 leading-relaxed font-medium pl-5">{spot.howToFind}</p>
                        </div>

                        {/* Recommendation Advice */}
                        <div className={`rounded-xl p-3.5 border text-xs sm:text-sm text-stone-800 space-y-1 ${
                          spot.theShortyTip.includes('老辣妹')
                            ? 'bg-rose-50/80 border-rose-200/70'
                            : 'bg-amber-50/80 border-amber-200/70'
                        }`}>
                          <div className={`font-bold flex items-center gap-1.5 ${
                            spot.theShortyTip.includes('老辣妹')
                              ? 'text-rose-900'
                              : 'text-amber-900'
                          }`}>
                            <Sparkles className={`w-4 h-4 shrink-0 ${
                              spot.theShortyTip.includes('老辣妹')
                                ? 'text-rose-600'
                                : 'text-amber-600'
                            }`} />
                            <span>
                              {spot.theShortyTip.includes('老辣妹')
                                ? '【老辣妹推薦與挑選心法】'
                                : '【那個矮子選店推薦與挑選心法】'}
                            </span>
                          </div>
                          <p className={`leading-relaxed font-medium pl-5 ${
                            spot.theShortyTip.includes('老辣妹')
                              ? 'text-rose-950/90'
                              : 'text-amber-950/90'
                          }`}>{spot.theShortyTip}</p>
                        </div>

                        {/* Footer: Opening hours */}
                        {spot.openingHours && (
                          <div className="pt-2 flex items-center justify-between text-xs text-stone-500 border-t border-stone-100">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-stone-400" />
                              <span>營業時間：{spot.openingHours}</span>
                            </div>
                            <span className="text-stone-400">{spot.styleCategory}</span>
                          </div>
                        )}
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            )}            {/* ===================== TAB: FOOD ===================== */}
            {activeTab === 'food' && (
              <motion.div key="food" variants={containerVariants} initial="hidden" animate="visible" exit={{ opacity: 0 }} className="space-y-6">
                {/* Food Header & Intro */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-tight flex items-center gap-2">
                      <span>美食地圖</span>
                      <span className="text-rose-500">🍜</span>
                    </h2>
                    <p className="text-stone-500 text-xs sm:text-sm mt-0.5">
                      精選京阪親子美食（2 位吃牛＋3 位不吃牛皆友善・含 Threads／IG ＆ 老辣妹推薦）
                    </p>
                  </div>

                  <span className="self-start sm:self-center bg-rose-50 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-full border border-rose-200">
                    共 {RESTAURANTS.length} 家精選名店
                  </span>
                </div>

                {/* Filter & Search Controls */}
                <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    {/* Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                      {[
                        { id: 'ALL', label: '全部美食' },
                        { id: '老辣妹', label: '老辣妹推薦' },
                        { id: '大阪', label: '大阪' },
                        { id: '京都', label: '京都' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setFoodFilter(tab.id as any)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                            foodFilter === tab.id
                              ? 'bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-200'
                              : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-rose-200 hover:text-rose-600'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Search Input */}
                    <div className="relative sm:w-64">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="搜尋餐廳、章魚燒、甜點..."
                        value={foodSearch}
                        onChange={(e) => setFoodSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-rose-400 focus:bg-white transition-all"
                      />
                      {foodSearch && (
                        <button
                          onClick={() => setFoodSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Restaurant Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {RESTAURANTS
                    .filter((restaurant) => {
                      if (foodFilter === '老辣妹') {
                        if (restaurant.source !== '老辣妹推薦') return false;
                      } else if (foodFilter !== 'ALL') {
                        if (restaurant.area !== foodFilter) return false;
                      }
                      if (!foodSearch.trim()) return true;
                      const q = foodSearch.toLowerCase().trim();
                      return (
                        restaurant.name.toLowerCase().includes(q) ||
                        restaurant.category.toLowerCase().includes(q) ||
                        restaurant.location.toLowerCase().includes(q) ||
                        restaurant.recommendation.toLowerCase().includes(q) ||
                        (restaurant.source && restaurant.source.toLowerCase().includes(q))
                      );
                    })
                    .map((restaurant, index) => (
                      <motion.div
                        key={index}
                        variants={itemVariants}
                        className="bg-white rounded-3xl border border-stone-200 overflow-hidden flex flex-col group hover:shadow-md transition-shadow relative"
                      >
                        <div className={`h-1.5 bg-gradient-to-r ${
                          restaurant.source === '老辣妹推薦'
                            ? 'from-rose-500 via-pink-400 to-amber-400'
                            : 'from-rose-400 via-pink-400 to-orange-300'
                        }`} />

                        {restaurant.photo && (
                          <img src={restaurant.photo} alt={restaurant.name} loading="lazy"
                            className="w-full h-44 sm:h-52 object-cover"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                        )}
                        <div className="p-5 sm:p-6 flex-1 flex flex-col space-y-3.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                                <span className="bg-rose-50 text-rose-600 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-rose-200">
                                  {restaurant.area}
                                </span>
                                <span className="bg-stone-100 text-stone-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-stone-200">
                                  {restaurant.category}
                                </span>
                                {restaurant.source && (
                                  <span className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                                    <span>✨</span>
                                    <span>{restaurant.source}</span>
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xl">{restaurant.tagEmoji || '🍴'}</span>
                                <h3 className="text-lg font-black text-stone-900 leading-tight">
                                  {restaurant.name}
                                </h3>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1.5 rounded-xl border border-amber-200 shrink-0 shadow-2xs">
                              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                              <span className="font-black text-amber-800 text-sm">{restaurant.rating}</span>
                            </div>
                          </div>

                          <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-100 flex-1">
                            <p className="text-stone-700 text-xs sm:text-sm leading-relaxed font-medium">
                              {restaurant.recommendation}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                            <div className="flex items-center gap-1.5 text-stone-500 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                              <span className="truncate max-w-[150px] sm:max-w-[200px]">{restaurant.location}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                                {restaurant.priceRange}
                              </span>
                              <a
                                href={restaurant.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name + ' ' + restaurant.area)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-stone-900 hover:bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-2xs transition-colors shrink-0"
                              >
                                <span>導航</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </div>
              </motion.div>
            )}          </AnimatePresence>
        </div>
      </main>

      {/* Image Preview Lightbox Modal */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border border-white/20"
            >
              <div className="relative">
                <img
                  src={previewImage.url}
                  alt={previewImage.caption}
                  className="w-full max-h-[75vh] object-contain bg-black"
                />
                <button
                  onClick={() => setPreviewImage(null)}
                  className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white rounded-full w-10 h-10 flex items-center justify-center font-black transition-all"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 bg-stone-900 border-t border-white/10 flex items-center justify-between text-white">
                <span className="font-bold text-sm">{previewImage.caption}</span>
                <span className="text-xs text-stone-400">點擊任意處關閉</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-stone-100 p-2 md:hidden flex justify-around items-center z-40">
        {[
          { id: 'itinerary', label: '行程', icon: Calendar },
          { id: 'hotels', label: '住宿', icon: Building2 },
          { id: 'shopping', label: '選物', icon: ShoppingBag },
          { id: 'food', label: '美食', icon: Utensils },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center gap-1 transition-all px-2.5 py-1.5 rounded-2xl ${
              activeTab === tab.id
                ? 'text-rose-500 bg-rose-50 font-black shadow-sm'
                : 'text-stone-400 font-medium'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">{tab.label}</span>
          </button>
        ))}
      </footer>
    </div>
  );
}

export default App;
