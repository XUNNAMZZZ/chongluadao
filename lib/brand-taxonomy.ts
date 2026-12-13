// lib/brand-taxonomy.ts
// Comprehensive 3-Category Threat Classification Taxonomy (300+ Entities)
// Strictly separates:
// 1. GAMBLING_BRAND: Thương hiệu cờ bạc vi phạm pháp luật (NOT impersonated brands)
// 2. CLONE_PLATFORM: Clone web chính thống (domains with 'clone' or mimicking 100+ global tech/entertainment platforms)
// 3. IMPERSONATED_AUTHORITY: Thương hiệu & cơ quan chính thống bị giả mạo (100+ VN banks, state agencies, utilities, e-wallets)

export type ThreatGroup = 'GAMBLING_BRAND' | 'CLONE_PLATFORM' | 'IMPERSONATED_AUTHORITY'

export interface BrandPatternEntry {
  keyword: string
  displayName: string
  officialDomains?: string[]
}

// 1. THƯƠNG HIỆU CỜ BẠC VI PHẠM PHÁP LUẬT (112 illegal gambling/casino/betting/tài xỉu brands)
export const ILLEGAL_GAMBLING_BRANDS: BrandPatternEntry[] = [
  { keyword: 'sunwin', displayName: 'Sunwin (Cổng game cờ bạc lậu)' },
  { keyword: 'go88', displayName: 'Go88 (Tài xỉu / Game bài lậu)' },
  { keyword: 'kubet', displayName: 'KuBet / KU Casino' },
  { keyword: 'thabet', displayName: 'ThaBet Casino' },
  { keyword: 'rikvip', displayName: 'RikVip (Cờ bạc trực tuyến)' },
  { keyword: '789club', displayName: '789Club (Đánh bạc đổi thưởng)' },
  { keyword: 'b52', displayName: 'B52 Club (Game bài lậu)' },
  { keyword: 'win79', displayName: 'Win79 (Tài xỉu online)' },
  { keyword: 'fun88', displayName: 'Fun88 (Nhà cái cá cược)' },
  { keyword: 'w88', displayName: 'W88 (Cá độ bóng đá / Casino)' },
  { keyword: '188bet', displayName: '188Bet (Cá cược thể thao)' },
  { keyword: 'bk8', displayName: 'BK8 (Nhà cái cá cược)' },
  { keyword: 'hi88', displayName: 'Hi88 (Tổ hợp cá cược lậu)' },
  { keyword: 'new88', displayName: 'New88 (Nhà cái trực tuyến)' },
  { keyword: 'jun88', displayName: 'Jun88 (Casino trực tuyến)' },
  { keyword: 'shbet', displayName: 'SHBet (Cá cược bất hợp pháp)' },
  { keyword: 'f88bet', displayName: 'F88Bet (Cờ bạc cá cược)' },
  { keyword: 'f88zd', displayName: 'F88ZD (Cổng tài xỉu lậu)' },
  { keyword: 'mb66', displayName: 'MB66 (Nhà cái Casino)' },
  { keyword: '78win', displayName: '78Win (Cá cược trực tuyến)' },
  { keyword: 'okvip', displayName: 'OKVIP (Liên minh cờ bạc xuyên biên giới)' },
  { keyword: 'debet', displayName: 'DeBet (Cá độ bóng đá)' },
  { keyword: 'sin88', displayName: 'Sin88 (Nhà cái cá cược)' },
  { keyword: 'zowin', displayName: 'ZoWin (Cờ bạc đổi thưởng)' },
  { keyword: 'yo88', displayName: 'Yo88 (Game bài đổi thưởng)' },
  { keyword: 'nhatvip', displayName: 'Nhất VIP (Sòng bạc online)' },
  { keyword: 'vicclub', displayName: 'VicClub (Game bài lậu)' },
  { keyword: 'gemwin', displayName: 'GemWin (Tài xỉu nổ hũ)' },
  { keyword: 'hitclub', displayName: 'HitClub (Cờ bạc trực tuyến)' },
  { keyword: 'vip79', displayName: 'VIP79 (Đánh bạc qua mạng)' },
  { keyword: 'iwin', displayName: 'iWin Club (Cờ bạc đổi thưởng)' },
  { keyword: 'twin68', displayName: 'Twin68 (Sòng bài di động)' },
  { keyword: 'kwin', displayName: 'KWin68 (Game bài cá cược)' },
  { keyword: 'cf68', displayName: 'CF68 (Sòng bạc trực tuyến)' },
  { keyword: 'dafabet', displayName: 'Dafabet (Nhà cái cá độ)' },
  { keyword: 'm88', displayName: 'M88 Mansion (Cá cược lậu)' },
  { keyword: 'fb88', displayName: 'FB88 (Cá độ thể thao)' },
  { keyword: 'vn88', displayName: 'VN88 (Sòng bạc trực tuyến)' },
  { keyword: 'bong88', displayName: 'Bong88 (Mạng cá độ bóng đá)' },
  { keyword: 'sbobet', displayName: 'SBOBET (Cá độ quốc tế lậu)' },
  { keyword: '1xbet', displayName: '1xBet (Nhà cái không phép)' },
  { keyword: 'bet365', displayName: 'Bet365 (Cá cược trực tuyến)' },
  { keyword: 'v9bet', displayName: 'V9Bet (Casino trực tuyến)' },
  { keyword: 'jbo', displayName: 'JBO Vietnam (Cá cược Esports)' },
  { keyword: 'letou', displayName: 'Letou (Sòng bạc online)' },
  { keyword: 'cmd368', displayName: 'CMD368 (Cá cược thể thao)' },
  { keyword: 'sv388', displayName: 'SV388 (Đá gà ăn tiền qua mạng)' },
  { keyword: 'ae888', displayName: 'AE888 (Sòng bạc Venus Casino)' },
  { keyword: 'qh88', displayName: 'QH88 (Nhà cái lô đề / Casino)' },
  { keyword: 'tk88', displayName: 'TK88 (Cá cược trực tuyến)' },
  { keyword: 'mu88', displayName: 'MU88 (Lô đề & Casino lậu)' },
  { keyword: 'oxbet', displayName: 'OxBet (Nhà cái cá độ)' },
  { keyword: 'five88', displayName: 'Five88 (Cá độ bóng đá)' },
  { keyword: 'red88', displayName: 'Red88 (Sòng bạc trực tuyến)' },
  { keyword: 'lode88', displayName: 'Lode88 (Đánh đề qua mạng)' },
  { keyword: 'may88', displayName: 'May88 (Nhà cái cá cược)' },
  { keyword: 'nbet', displayName: 'NBet (Cá cược thể thao)' },
  { keyword: 'one88', displayName: 'One88 (Nhà cái bất hợp pháp)' },
  { keyword: 'sky88', displayName: 'Sky88 (Cá độ trực tuyến)' },
  { keyword: 'viva88', displayName: 'Viva88 (Mạng tổng bóng đá)' },
  { keyword: 'xoso66', displayName: 'XoSo66 (Lô đề cờ bạc lậu)' },
  { keyword: 'vn138', displayName: 'VN138 (Đá gà & Casino)' },
  { keyword: 'kv999', displayName: 'KV999 (Sòng bạc trực tuyến)' },
  { keyword: 'bet88', displayName: 'Bet88 (Nhà cái cá độ)' },
  { keyword: '8kbet', displayName: '8KBet (Sòng bạc online)' },
  { keyword: '888b', displayName: '888B (Nổ hũ & Casino lậu)' },
  { keyword: 'ku11', displayName: 'KU11 (Nhánh KuBet cờ bạc)' },
  { keyword: 'soc88', displayName: 'Soc88 (Cá cược đổi thưởng)' },
  { keyword: 'rik88', displayName: 'Rik88 (Tài xỉu online)' },
  { keyword: 'manclub', displayName: 'ManClub (Game bài đổi thưởng)' },
  { keyword: 'top88', displayName: 'Top88 (Cổng cờ bạc mạng)' },
  { keyword: 'zo88', displayName: 'Zo88 (Nổ hũ tài xỉu)' },
  { keyword: 'v8club', displayName: 'V8Club (Sòng bài trực tuyến)' },
  { keyword: 'bayvip', displayName: 'BayVIP (Cổng nổ hũ lậu)' },
  { keyword: 'bumclub', displayName: 'BumClub (Game đánh bạc)' },
  { keyword: 'royvin', displayName: 'RoyVin (Tài xỉu đổi thưởng)' },
  { keyword: 'nagavip', displayName: 'NagaVIP (Sòng bạc online)' },
  { keyword: 'sieuno', displayName: 'Siêu Nổ (Quay hũ cờ bạc)' },
  { keyword: 'nohu90', displayName: 'NoHu90 (Nổ hũ ăn tiền)' },
  { keyword: 'nohu52', displayName: 'NoHu52 (Cờ bạc quay hũ)' },
  { keyword: 'uk88', displayName: 'UK88 (Cá cược bóng đá)' },
  { keyword: 'happyluke', displayName: 'HappyLuke (Sòng bạc Slot)' },
  { keyword: '12bet', displayName: '12Bet (Nhà cái cá cược)' },
  { keyword: 'betway', displayName: 'Betway (Cá độ không phép)' },
  { keyword: 'vwin', displayName: 'VWin (Casino trực tuyến)' },
  { keyword: '7ball', displayName: '7Ball (Sòng bạc cá cược)' },
  { keyword: 'hl8', displayName: 'HL8 (Nhà cái trực tuyến)' },
  { keyword: 'vn68', displayName: 'VN68 (Cổng game cờ bạc)' },
  { keyword: 'kbet', displayName: 'KBet (Cá cược bóng đá)' },
  { keyword: 'kingfun', displayName: 'KingFun (Quay hũ đổi thưởng)' },
  { keyword: 'bocclub', displayName: 'Bốc Club (Cờ bạc online)' },
  { keyword: 'fanvip', displayName: 'FanVIP (Game bài đổi tiền)' },
  { keyword: 'locclub', displayName: 'Lộc Club (Nổ hũ tài xỉu)' },
  { keyword: 'g88', displayName: 'G88 (Tài xỉu trực tuyến)' },
  { keyword: 'm365', displayName: 'M365 Win (Cổng bài bạc)' },
  { keyword: 'r88', displayName: 'R88 Vin (Game đánh bạc)' },
  { keyword: 'w365', displayName: 'W365 Win (Sòng bạc mạng)' },
  { keyword: 'ee88', displayName: 'EE88 (Nhà cái lô đề)' },
  { keyword: 's666', displayName: 'S666 (Casino xuyên biên giới)' },
  { keyword: '79king', displayName: '79King (Nổ hũ cá cược)' },
  { keyword: '33win', displayName: '33Win (Sòng bạc trực tuyến)' },
  { keyword: '99ok', displayName: '99OK (Nhà cái cờ bạc)' },
  { keyword: 'gk88', displayName: 'GK88 (Casino & Bắn cá ăn tiền)' },
  { keyword: 'hello88', displayName: 'Hello88 (Cổng cá cược lậu)' },
  { keyword: 'j88', displayName: 'J88 (Sòng bạc đổi thưởng)' },
  { keyword: 'u888', displayName: 'U888 (Nhà cái cá cược)' },
  { keyword: 'abc8', displayName: 'ABC8 (Cờ bạc trực tuyến)' },
  { keyword: 'clzl', displayName: 'CLZL (Casino Slots & Chẵn lẻ lậu)' },
  { keyword: 'chanlemomo', displayName: 'Chẵn Lẻ MoMo (Đánh bạc mã giao dịch)' },
  { keyword: 'socdiamomo', displayName: 'Xóc Đĩa Online (Cờ bạc mạng)' },
  { keyword: 'baucuazalo', displayName: 'Bầu Cua / Tài Xỉu Zalo' },
  { keyword: 'taixiu', displayName: 'Tài Xỉu Online (Cờ bạc lậu)' },
  { keyword: 'baccarat', displayName: 'Live Baccarat Casino' },
  { keyword: 'casino', displayName: 'Sòng Bạc Casino Trực Tuyến' },
]

// 2. CLONE WEB CHÍNH THỐNG (116 global tech, streaming, social, gaming, cloud & SaaS brands)
export const CLONED_OFFICIAL_PLATFORMS: BrandPatternEntry[] = [
  { keyword: 'netflix', displayName: 'Netflix (Clone Web)', officialDomains: ['netflix.com'] },
  { keyword: 'spotify', displayName: 'Spotify (Clone Web)', officialDomains: ['spotify.com'] },
  { keyword: 'facebook', displayName: 'Facebook / Meta (Clone)', officialDomains: ['facebook.com', 'fb.com'] },
  { keyword: 'messenger', displayName: 'Messenger (Clone)', officialDomains: ['messenger.com'] },
  { keyword: 'instagram', displayName: 'Instagram (Clone)', officialDomains: ['instagram.com'] },
  { keyword: 'threads', displayName: 'Threads (Clone)', officialDomains: ['threads.net'] },
  { keyword: 'whatsapp', displayName: 'WhatsApp (Clone)', officialDomains: ['whatsapp.com'] },
  { keyword: 'zalo', displayName: 'Zalo Web (Clone)', officialDomains: ['zalo.me', 'chat.zalo.me'] },
  { keyword: 'tiktok', displayName: 'TikTok (Clone)', officialDomains: ['tiktok.com'] },
  { keyword: 'douyin', displayName: 'Douyin (Clone)', officialDomains: ['douyin.com'] },
  { keyword: 'google', displayName: 'Google Account (Clone)', officialDomains: ['google.com', 'google.com.vn'] },
  { keyword: 'gmail', displayName: 'Gmail (Clone)', officialDomains: ['gmail.com', 'mail.google.com'] },
  { keyword: 'youtube', displayName: 'YouTube (Clone)', officialDomains: ['youtube.com', 'youtu.be'] },
  { keyword: 'gdrive', displayName: 'Google Drive (Clone)', officialDomains: ['drive.google.com'] },
  { keyword: 'telegram', displayName: 'Telegram Web (Clone)', officialDomains: ['telegram.org', 't.me'] },
  { keyword: 'discord', displayName: 'Discord (Clone)', officialDomains: ['discord.com', 'discord.gg'] },
  { keyword: 'viber', displayName: 'Viber (Clone)', officialDomains: ['viber.com'] },
  { keyword: 'wechat', displayName: 'WeChat (Clone)', officialDomains: ['wechat.com'] },
  { keyword: 'kakaotalk', displayName: 'KakaoTalk (Clone)', officialDomains: ['kakao.com'] },
  { keyword: 'snapchat', displayName: 'Snapchat (Clone)', officialDomains: ['snapchat.com'] },
  { keyword: 'pinterest', displayName: 'Pinterest (Clone)', officialDomains: ['pinterest.com'] },
  { keyword: 'reddit', displayName: 'Reddit (Clone)', officialDomains: ['reddit.com'] },
  { keyword: 'twitter', displayName: 'X / Twitter (Clone)', officialDomains: ['twitter.com', 'x.com'] },
  { keyword: 'linkedin', displayName: 'LinkedIn (Clone)', officialDomains: ['linkedin.com'] },
  { keyword: 'twitch', displayName: 'Twitch (Clone)', officialDomains: ['twitch.tv'] },
  { keyword: 'chatgpt', displayName: 'ChatGPT / OpenAI (Clone)', officialDomains: ['chatgpt.com', 'openai.com'] },
  { keyword: 'openai', displayName: 'OpenAI Platform (Clone)', officialDomains: ['openai.com'] },
  { keyword: 'claude', displayName: 'Claude AI (Clone)', officialDomains: ['claude.ai', 'anthropic.com'] },
  { keyword: 'midjourney', displayName: 'Midjourney (Clone)', officialDomains: ['midjourney.com'] },
  { keyword: 'perplexity', displayName: 'Perplexity AI (Clone)', officialDomains: ['perplexity.ai'] },
  { keyword: 'canva', displayName: 'Canva Pro (Clone)', officialDomains: ['canva.com'] },
  { keyword: 'capcut', displayName: 'CapCut Web (Clone)', officialDomains: ['capcut.com'] },
  { keyword: 'adobe', displayName: 'Adobe Creative Cloud (Clone)', officialDomains: ['adobe.com'] },
  { keyword: 'photoshop', displayName: 'Photoshop Online (Clone)', officialDomains: ['adobe.com'] },
  { keyword: 'figma', displayName: 'Figma (Clone)', officialDomains: ['figma.com'] },
  { keyword: 'notion', displayName: 'Notion (Clone)', officialDomains: ['notion.so'] },
  { keyword: 'trello', displayName: 'Trello (Clone)', officialDomains: ['trello.com'] },
  { keyword: 'asana', displayName: 'Asana (Clone)', officialDomains: ['asana.com'] },
  { keyword: 'jira', displayName: 'Atlassian Jira (Clone)', officialDomains: ['atlassian.com'] },
  { keyword: 'slack', displayName: 'Slack Workspace (Clone)', officialDomains: ['slack.com'] },
  { keyword: 'zoom', displayName: 'Zoom Meeting (Clone)', officialDomains: ['zoom.us'] },
  { keyword: 'microsoft', displayName: 'Microsoft 365 (Clone)', officialDomains: ['microsoft.com', 'live.com', 'office.com'] },
  { keyword: 'office365', displayName: 'Office 365 Login (Clone)', officialDomains: ['office.com'] },
  { keyword: 'outlook', displayName: 'Outlook Mail (Clone)', officialDomains: ['outlook.com', 'live.com'] },
  { keyword: 'onedrive', displayName: 'OneDrive Cloud (Clone)', officialDomains: ['onedrive.live.com'] },
  { keyword: 'sharepoint', displayName: 'SharePoint (Clone)', officialDomains: ['sharepoint.com'] },
  { keyword: 'github', displayName: 'GitHub Portal (Clone)', officialDomains: ['github.com'] },
  { keyword: 'gitlab', displayName: 'GitLab (Clone)', officialDomains: ['gitlab.com'] },
  { keyword: 'bitbucket', displayName: 'Bitbucket (Clone)', officialDomains: ['bitbucket.org'] },
  { keyword: 'cloudflare', displayName: 'Cloudflare Dashboard (Clone)', officialDomains: ['cloudflare.com'] },
  { keyword: 'digitalocean', displayName: 'DigitalOcean (Clone)', officialDomains: ['digitalocean.com'] },
  { keyword: 'aws', displayName: 'AWS Console (Clone)', officialDomains: ['aws.amazon.com'] },
  { keyword: 'icloud', displayName: 'Apple iCloud (Clone)', officialDomains: ['icloud.com', 'apple.com'] },
  { keyword: 'appleid', displayName: 'Apple ID (Clone)', officialDomains: ['apple.com'] },
  { keyword: 'itunes', displayName: 'Apple iTunes (Clone)', officialDomains: ['apple.com'] },
  { keyword: 'samsung', displayName: 'Samsung Account (Clone)', officialDomains: ['samsung.com'] },
  { keyword: 'xiaomi', displayName: 'Xiaomi Mi Cloud (Clone)', officialDomains: ['mi.com', 'xiaomi.com'] },
  { keyword: 'steam', displayName: 'Steam Community (Clone)', officialDomains: ['steampowered.com', 'steamcommunity.com'] },
  { keyword: 'steamcommunity', displayName: 'Steam Trade (Clone)', officialDomains: ['steamcommunity.com'] },
  { keyword: 'roblox', displayName: 'Roblox Robux (Clone)', officialDomains: ['roblox.com'] },
  { keyword: 'epicgames', displayName: 'Epic Games (Clone)', officialDomains: ['epicgames.com'] },
  { keyword: 'fortnite', displayName: 'Fortnite V-Bucks (Clone)', officialDomains: ['fortnite.com'] },
  { keyword: 'riotgames', displayName: 'Riot Games (Clone)', officialDomains: ['riotgames.com'] },
  { keyword: 'valorant', displayName: 'Valorant Store (Clone)', officialDomains: ['playvalorant.com'] },
  { keyword: 'leagueoflegends', displayName: 'League of Legends (Clone)', officialDomains: ['leagueoflegends.com'] },
  { keyword: 'garena', displayName: 'Garena Nạp Thẻ (Clone)', officialDomains: ['garena.vn', 'napthe.vn'] },
  { keyword: 'freefire', displayName: 'Free Fire Kim Cương (Clone)', officialDomains: ['ff.garena.com'] },
  { keyword: 'genshin', displayName: 'Genshin Impact (Clone)', officialDomains: ['hoyoverse.com'] },
  { keyword: 'hoyoverse', displayName: 'HoYoverse (Clone)', officialDomains: ['hoyoverse.com'] },
  { keyword: 'midasbuy', displayName: 'PUBG Midasbuy (Clone)', officialDomains: ['midasbuy.com'] },
  { keyword: 'playstation', displayName: 'PlayStation Network (Clone)', officialDomains: ['playstation.com'] },
  { keyword: 'xbox', displayName: 'Xbox Live (Clone)', officialDomains: ['xbox.com'] },
  { keyword: 'nintendo', displayName: 'Nintendo Account (Clone)', officialDomains: ['nintendo.com'] },
  { keyword: 'blizzard', displayName: 'Battle.net Blizzard (Clone)', officialDomains: ['battle.net', 'blizzard.com'] },
  { keyword: 'minecraft', displayName: 'Minecraft Mojang (Clone)', officialDomains: ['minecraft.net'] },
  { keyword: 'paypal', displayName: 'PayPal Checkout (Clone)', officialDomains: ['paypal.com'] },
  { keyword: 'stripe', displayName: 'Stripe Billing (Clone)', officialDomains: ['stripe.com'] },
  { keyword: 'revolut', displayName: 'Revolut Banking (Clone)', officialDomains: ['revolut.com'] },
  { keyword: 'payoneer', displayName: 'Payoneer Global (Clone)', officialDomains: ['payoneer.com'] },
  { keyword: 'skrill', displayName: 'Skrill Wallet (Clone)', officialDomains: ['skrill.com'] },
  { keyword: 'binance', displayName: 'Binance Exchange (Clone)', officialDomains: ['binance.com'] },
  { keyword: 'coinbase', displayName: 'Coinbase Wallet (Clone)', officialDomains: ['coinbase.com'] },
  { keyword: 'bybit', displayName: 'Bybit Crypto (Clone)', officialDomains: ['bybit.com'] },
  { keyword: 'okx', displayName: 'OKX Web3 (Clone)', officialDomains: ['okx.com'] },
  { keyword: 'kucoin', displayName: 'KuCoin Exchange (Clone)', officialDomains: ['kucoin.com'] },
  { keyword: 'bitget', displayName: 'Bitget Trade (Clone)', officialDomains: ['bitget.com'] },
  { keyword: 'kraken', displayName: 'Kraken Crypto (Clone)', officialDomains: ['kraken.com'] },
  { keyword: 'metamask', displayName: 'MetaMask Seed (Clone)', officialDomains: ['metamask.io'] },
  { keyword: 'trustwallet', displayName: 'Trust Wallet (Clone)', officialDomains: ['trustwallet.com'] },
  { keyword: 'phantom', displayName: 'Phantom Solana (Clone)', officialDomains: ['phantom.app'] },
  { keyword: 'ledger', displayName: 'Ledger Live (Clone)', officialDomains: ['ledger.com'] },
  { keyword: 'opensea', displayName: 'OpenSea NFT (Clone)', officialDomains: ['opensea.io'] },
  { keyword: 'uniswap', displayName: 'Uniswap DEX (Clone)', officialDomains: ['uniswap.org'] },
  { keyword: 'amazon', displayName: 'Amazon Store (Clone)', officialDomains: ['amazon.com'] },
  { keyword: 'ebay', displayName: 'eBay Market (Clone)', officialDomains: ['ebay.com'] },
  { keyword: 'aliexpress', displayName: 'AliExpress (Clone)', officialDomains: ['aliexpress.com'] },
  { keyword: 'alibaba', displayName: 'Alibaba B2B (Clone)', officialDomains: ['alibaba.com'] },
  { keyword: 'taobao', displayName: 'Taobao (Clone)', officialDomains: ['taobao.com'] },
  { keyword: 'temu', displayName: 'Temu Mall (Clone)', officialDomains: ['temu.com'] },
  { keyword: 'shein', displayName: 'SHEIN Fashion (Clone)', officialDomains: ['shein.com'] },
  { keyword: 'etsy', displayName: 'Etsy Shop (Clone)', officialDomains: ['etsy.com'] },
  { keyword: 'walmart', displayName: 'Walmart (Clone)', officialDomains: ['walmart.com'] },
  { keyword: 'uber', displayName: 'Uber Ride (Clone)', officialDomains: ['uber.com'] },
  { keyword: 'grab', displayName: 'Grab App (Clone)', officialDomains: ['grab.com'] },
  { keyword: 'booking', displayName: 'Booking.com (Clone)', officialDomains: ['booking.com'] },
  { keyword: 'agoda', displayName: 'Agoda Hotel (Clone)', officialDomains: ['agoda.com'] },
  { keyword: 'airbnb', displayName: 'Airbnb Host (Clone)', officialDomains: ['airbnb.com'] },
  { keyword: 'coursera', displayName: 'Coursera (Clone)', officialDomains: ['coursera.org'] },
  { keyword: 'duolingo', displayName: 'Duolingo (Clone)', officialDomains: ['duolingo.com'] },
  { keyword: 'dropbox', displayName: 'Dropbox Share (Clone)', officialDomains: ['dropbox.com'] },
  { keyword: 'mediafire', displayName: 'MediaFire Download (Clone)', officialDomains: ['mediafire.com'] },
  { keyword: 'shopify', displayName: 'Shopify Admin (Clone)', officialDomains: ['shopify.com'] },
  { keyword: 'docusign', displayName: 'DocuSign Document (Clone)', officialDomains: ['docusign.com'] },
  { keyword: 'teamviewer', displayName: 'TeamViewer Remote (Clone)', officialDomains: ['teamviewer.com'] },
  { keyword: 'anydesk', displayName: 'AnyDesk Remote (Clone)', officialDomains: ['anydesk.com'] },
  { keyword: 'telekom', displayName: 'Telekom Portal (Clone)', officialDomains: ['telekom.de', 'telekom.hu'] },
]

// 3. THƯƠNG HIỆU & CƠ QUAN CHÍNH THỐNG BỊ GIẢ MẠO (118 Vietnamese authorities, banks, e-wallets, utilities & major services)
export const IMPERSONATED_AUTHORITIES_AND_BRANDS: BrandPatternEntry[] = [
  // Cơ quan Nhà nước & Hạ tầng công
  { keyword: 'bocongan', displayName: 'Bộ Công An', officialDomains: ['bocongan.gov.vn', 'mps.gov.vn'] },
  { keyword: 'boconga', displayName: 'Bộ Công An', officialDomains: ['bocongan.gov.vn'] },
  { keyword: 'congan', displayName: 'Công An Nhân Dân', officialDomains: ['cand.com.vn', 'bocongan.gov.vn'] },
  { keyword: 'vneid', displayName: 'VNeID / Định danh điện tử', officialDomains: ['vneid.gov.vn'] },
  { keyword: 'dichvucong', displayName: 'Cổng Dịch Vụ Công Quốc Gia', officialDomains: ['dichvucong.gov.vn'] },
  { keyword: 'chinhphu', displayName: 'Cổng Thông Tin Chính Phủ', officialDomains: ['chinhphu.vn'] },
  { keyword: 'quochoi', displayName: 'Cổng TTĐT Quốc Hội', officialDomains: ['quochoi.vn'] },
  { keyword: 'boquocphong', displayName: 'Bộ Quốc Phòng', officialDomains: ['mod.gov.vn'] },
  { keyword: 'botaichinh', displayName: 'Bộ Tài Chính', officialDomains: ['mof.gov.vn'] },
  { keyword: 'tongcucthue', displayName: 'Tổng Cục Thuế (eTax)', officialDomains: ['gdt.gov.vn', 'thuedientu.gdt.gov.vn'] },
  { keyword: 'thuedientu', displayName: 'Thuế Điện Tử eTax Mobile', officialDomains: ['thuedientu.gdt.gov.vn'] },
  { keyword: 'etax', displayName: 'Ứng dụng eTax Tổng Cục Thuế', officialDomains: ['gdt.gov.vn'] },
  { keyword: 'haiquan', displayName: 'Tổng Cục Hải Quan', officialDomains: ['customs.gov.vn'] },
  { keyword: 'khobac', displayName: 'Kho Bạc Nhà Nước', officialDomains: ['vst.mof.gov.vn'] },
  { keyword: 'sbv', displayName: 'Ngân Hàng Nhà Nước VN', officialDomains: ['sbv.gov.vn'] },
  { keyword: 'baohiemxahoi', displayName: 'Bảo Hiểm Xã Hội VN', officialDomains: ['baohiemxahoi.gov.vn'] },
  { keyword: 'vssid', displayName: 'VssID — BHXH Số', officialDomains: ['baohiemxahoi.gov.vn'] },
  { keyword: 'bhxh', displayName: 'Bảo Hiểm Xã Hội Việt Nam', officialDomains: ['baohiemxahoi.gov.vn'] },
  { keyword: 'boyte', displayName: 'Bộ Y Tế', officialDomains: ['moh.gov.vn'] },
  { keyword: 'bogiaoduc', displayName: 'Bộ Giáo Dục & Đào Tạo', officialDomains: ['moet.gov.vn'] },
  { keyword: 'mic', displayName: 'Bộ Thông Tin & Truyền Thông', officialDomains: ['mic.gov.vn'] },
  { keyword: 'ncsc', displayName: 'Trung tâm Giám sát ATTT NCSC', officialDomains: ['ncsc.gov.vn', 'khonggianmang.vn'] },
  { keyword: 'tinnhiemmang', displayName: 'Tín Nhiệm Mạng Quốc Gia', officialDomains: ['tinnhiemmang.vn'] },
  { keyword: 'csgt', displayName: 'Cục Cảnh Sát Giao Thông', officialDomains: ['csgt.vn'] },
  { keyword: 'phatnguoi', displayName: 'Cổng Tra Cứu Phạt Nguội CSGT', officialDomains: ['csgt.vn'] },
  { keyword: 'dangkiem', displayName: 'Cục Đăng Kiểm Việt Nam', officialDomains: ['vr.org.vn'] },
  { keyword: 'xuatnhapcanh', displayName: 'Cục Quản Lý Xuất Nhập Cảnh', officialDomains: ['xuatnhapcanh.gov.vn'] },
  { keyword: 'toaan', displayName: 'Tòa Án Nhân Dân Tối Cao', officialDomains: ['toaan.gov.vn'] },
  { keyword: 'vienkiemsat', displayName: 'Viện Kiểm Sát Nhân Dân', officialDomains: ['vksndtc.gov.vn'] },
  { keyword: 'thanhtra', displayName: 'Thanh Tra Chính Phủ', officialDomains: ['thanhtra.gov.vn'] },
  { keyword: 'bocongthuong', displayName: 'Bộ Công Thương', officialDomains: ['moit.gov.vn'] },
  { keyword: 'qltt', displayName: 'Tổng Cục Quản Lý Thị Trường', officialDomains: ['dms.gov.vn'] },
  { keyword: 'evn', displayName: 'Tập Đoàn Điện Lực EVN', officialDomains: ['evn.com.vn'] },
  { keyword: 'dienluc', displayName: 'Tổng Công Ty Điện Lực EVN', officialDomains: ['evn.com.vn'] },
  { keyword: 'evnhanoi', displayName: 'Điện Lực EVN Hà Nội', officialDomains: ['evnhanoi.vn'] },
  { keyword: 'evnhcmc', displayName: 'Điện Lực EVN TP.HCM', officialDomains: ['evnhcmc.vn'] },
  { keyword: 'sawaco', displayName: 'Cấp Nước SAWACO', officialDomains: ['sawaco.com.vn'] },

  // Ngân hàng Thương mại Việt Nam
  { keyword: 'vietcombank', displayName: 'Ngân hàng Vietcombank', officialDomains: ['vietcombank.com.vn'] },
  { keyword: 'vcbdigibank', displayName: 'VCB Digibank (Vietcombank)', officialDomains: ['vietcombank.com.vn'] },
  { keyword: 'vietinbank', displayName: 'Ngân hàng VietinBank', officialDomains: ['vietinbank.vn'] },
  { keyword: 'ipay', displayName: 'VietinBank iPay', officialDomains: ['vietinbank.vn'] },
  { keyword: 'bidv', displayName: 'Ngân hàng BIDV', officialDomains: ['bidv.com.vn'] },
  { keyword: 'agribank', displayName: 'Ngân hàng Agribank', officialDomains: ['agribank.com.vn'] },
  { keyword: 'mbbank', displayName: 'Ngân hàng Quân đội MBBank', officialDomains: ['mbbank.com.vn'] },
  { keyword: 'techcombank', displayName: 'Ngân hàng Techcombank', officialDomains: ['techcombank.com'] },
  { keyword: 'acb', displayName: 'Ngân hàng Á Châu ACB', officialDomains: ['acb.com.vn'] },
  { keyword: 'vpbank', displayName: 'Ngân hàng VPBank', officialDomains: ['vpbank.com.vn'] },
  { keyword: 'sacombank', displayName: 'Ngân hàng Sacombank', officialDomains: ['sacombank.com.vn'] },
  { keyword: 'tpbank', displayName: 'Ngân hàng TPBank', officialDomains: ['tpb.vn'] },
  { keyword: 'hdbank', displayName: 'Ngân hàng HDBank', officialDomains: ['hdbank.com.vn'] },
  { keyword: 'vib', displayName: 'Ngân hàng Quốc Tế VIB', officialDomains: ['vib.com.vn'] },
  { keyword: 'shb', displayName: 'Ngân hàng SHB', officialDomains: ['shb.com.vn'] },
  { keyword: 'seabank', displayName: 'Ngân hàng SeABank', officialDomains: ['seabank.com.vn'] },
  { keyword: 'msb', displayName: 'Ngân hàng Hàng Hải MSB', officialDomains: ['msb.com.vn'] },
  { keyword: 'ocb', displayName: 'Ngân hàng Phương Đông OCB', officialDomains: ['ocb.com.vn'] },
  { keyword: 'lpbank', displayName: 'Ngân hàng Lộc Phát LPBank', officialDomains: ['lpbank.com.vn'] },
  { keyword: 'eximbank', displayName: 'Ngân hàng Eximbank', officialDomains: ['eximbank.com.vn'] },
  { keyword: 'namabank', displayName: 'Ngân hàng Nam Á Bank', officialDomains: ['namabank.com.vn'] },
  { keyword: 'abbank', displayName: 'Ngân hàng An Bình ABBank', officialDomains: ['abbank.vn'] },
  { keyword: 'bacabank', displayName: 'Ngân hàng Bắc Á Bank', officialDomains: ['baca-bank.vn'] },
  { keyword: 'pvcombank', displayName: 'Ngân hàng PVcomBank', officialDomains: ['pvcombank.com.vn'] },
  { keyword: 'vietbank', displayName: 'Ngân hàng VietBank', officialDomains: ['vietbank.com.vn'] },
  { keyword: 'vietabank', displayName: 'Ngân hàng Việt Á Bank', officialDomains: ['vietabank.com.vn'] },
  { keyword: 'ncb', displayName: 'Ngân hàng Quốc Dân NCB', officialDomains: ['ncb-bank.vn'] },
  { keyword: 'oceanbank', displayName: 'Ngân hàng OceanBank', officialDomains: ['oceanbank.vn'] },
  { keyword: 'baovietbank', displayName: 'Ngân hàng Bảo Việt', officialDomains: ['baovietbank.vn'] },
  { keyword: 'saigonbank', displayName: 'Ngân hàng Saigonbank', officialDomains: ['saigonbank.com.vn'] },
  { keyword: 'pgbank', displayName: 'Ngân hàng PGBank', officialDomains: ['pgbank.com.vn'] },
  { keyword: 'kienlongbank', displayName: 'Ngân hàng KienlongBank', officialDomains: ['kienlongbank.com'] },
  { keyword: 'bvbank', displayName: 'Ngân hàng Bản Việt BVBank', officialDomains: ['bvbank.net.vn'] },
  { keyword: 'timo', displayName: 'Ngân hàng số Timo', officialDomains: ['timo.vn'] },
  { keyword: 'tnex', displayName: 'Ngân hàng thuần số TNEX', officialDomains: ['tnex.com.vn'] },

  // Ví điện tử, Thanh toán, Chứng khoán & Tài chính tiêu dùng
  { keyword: 'momo', displayName: 'Ví điện tử MoMo', officialDomains: ['momo.vn'] },
  { keyword: 'zalopay', displayName: 'Ví điện tử ZaloPay', officialDomains: ['zalopay.vn'] },
  { keyword: 'vnpay', displayName: 'Cổng thanh toán VNPay', officialDomains: ['vnpay.vn'] },
  { keyword: 'viettelmoney', displayName: 'Viettel Money', officialDomains: ['viettelmoney.vn'] },
  { keyword: 'shopeepay', displayName: 'Ví ShopeePay', officialDomains: ['shopeepay.vn'] },
  { keyword: 'payoo', displayName: 'Cổng thanh toán Payoo', officialDomains: ['payoo.vn'] },
  { keyword: 'baokim', displayName: 'Cổng thanh toán Bảo Kim', officialDomains: ['baokim.vn'] },
  { keyword: 'nganluong', displayName: 'Ví Ngân Lượng', officialDomains: ['nganluong.vn'] },
  { keyword: 'vtcpay', displayName: 'Ví điện tử VTC Pay', officialDomains: ['vtcpay.vn'] },
  { keyword: 'napas', displayName: 'Chuyển mạch Quốc gia NAPAS', officialDomains: ['napas.com.vn'] },
  { keyword: 'cic', displayName: 'Trung tâm Tín dụng Quốc gia CIC', officialDomains: ['cic.gov.vn'] },
  { keyword: 'fecredit', displayName: 'Tài chính FE Credit', officialDomains: ['fecredit.com.vn'] },
  { keyword: 'homecredit', displayName: 'Tài chính Home Credit', officialDomains: ['homecredit.vn'] },
  { keyword: 'hdsaison', displayName: 'Tài chính HD Saison', officialDomains: ['hdsaison.com.vn'] },
  { keyword: 'miraeasset', displayName: 'Tài chính Mirae Asset', officialDomains: ['mafvn.vn'] },
  { keyword: 'mcredit', displayName: 'Tài chính MB Shinsei Mcredit', officialDomains: ['mcredit.com.vn'] },
  { keyword: 'ssi', displayName: 'Chứng khoán SSI', officialDomains: ['ssi.com.vn'] },
  { keyword: 'vndirect', displayName: 'Chứng khoán VNDirect', officialDomains: ['vndirect.com.vn'] },
  { keyword: 'tcbs', displayName: 'Chứng khoán Techcom TCBS', officialDomains: ['tcbs.com.vn'] },

  // Viễn thông, Vận chuyển, Thương mại điện tử & Tập đoàn lớn tại VN
  { keyword: 'viettel', displayName: 'Tập đoàn Viettel Telecom', officialDomains: ['viettel.vn', 'vietteltelecom.vn'] },
  { keyword: 'vnpt', displayName: 'Tập đoàn Bưu chính Viễn thông VNPT', officialDomains: ['vnpt.com.vn'] },
  { keyword: 'vinaphone', displayName: 'Nhà mạng VinaPhone', officialDomains: ['vinaphone.com.vn'] },
  { keyword: 'mobifone', displayName: 'Nhà mạng MobiFone', officialDomains: ['mobifone.vn'] },
  { keyword: 'fpttelecom', displayName: 'FPT Telecom', officialDomains: ['fpt.vn'] },
  { keyword: 'vnpost', displayName: 'Bưu điện Việt Nam VNPost', officialDomains: ['vnpost.vn'] },
  { keyword: 'viettelpost', displayName: 'Chuyển phát Viettel Post', officialDomains: ['viettelpost.com.vn'] },
  { keyword: 'ghtk', displayName: 'Giao Hàng Tiết Kiệm (GHTK)', officialDomains: ['giaohangtietkiem.vn'] },
  { keyword: 'giaohangnhanh', displayName: 'Giao Hàng Nhanh (GHN)', officialDomains: ['ghn.vn'] },
  { keyword: 'jtexpress', displayName: 'Chuyển phát J&T Express', officialDomains: ['jtexpress.vn'] },
  { keyword: 'ninjavan', displayName: 'Chuyển phát Ninja Van', officialDomains: ['ninjavan.co'] },
  { keyword: 'xanhsm', displayName: 'Taxi điện Xanh SM', officialDomains: ['xanhsm.com'] },
  { keyword: 'shopee', displayName: 'Sàn TMĐT Shopee Việt Nam', officialDomains: ['shopee.vn'] },
  { keyword: 'tiki', displayName: 'Sàn TMĐT Tiki', officialDomains: ['tiki.vn'] },
  { keyword: 'lazada', displayName: 'Sàn TMĐT Lazada VN', officialDomains: ['lazada.vn'] },
  { keyword: 'sendo', displayName: 'Sàn TMĐT Sendo', officialDomains: ['sendo.vn'] },
  { keyword: 'thegioididong', displayName: 'Thế Giới Di Động', officialDomains: ['thegioididong.com'] },
  { keyword: 'dienmayxanh', displayName: 'Điện Máy Xanh', officialDomains: ['dienmayxanh.com'] },
  { keyword: 'fptshop', displayName: 'Hệ thống FPT Shop', officialDomains: ['fptshop.com.vn'] },
  { keyword: 'cellphones', displayName: 'Hệ thống CellphoneS', officialDomains: ['cellphones.com.vn'] },
  { keyword: 'vinfast', displayName: 'Hãng xe VinFast', officialDomains: ['vinfastauto.com'] },
  { keyword: 'vinhomes', displayName: 'Bất động sản Vinhomes', officialDomains: ['vinhomes.vn'] },
  { keyword: 'vietnamairlines', displayName: 'Hãng hàng không Vietnam Airlines', officialDomains: ['vietnamairlines.com'] },
  { keyword: 'vietjet', displayName: 'Hãng hàng không Vietjet Air', officialDomains: ['vietjetair.com'] },
  { keyword: 'pnj', displayName: 'Vàng bạc Đá quý PNJ', officialDomains: ['pnj.com.vn'] },
  { keyword: 'sjc', displayName: 'Vàng bạc Đá quý SJC', officialDomains: ['sjc.com.vn'] },
  { keyword: 'petrolimex', displayName: 'Tập đoàn Xăng dầu Petrolimex', officialDomains: ['petrolimex.com.vn'] },
]

const CLONE_URL_KEYWORDS = ['clone', 'replica', 'mirror', 'copy', 'practice', 'mock-login', 'webui-auth']

const FREE_HOSTING_CLONE_SUFFIXES = [
  '.vercel.app',
  '.netlify.app',
  '.github.io',
  '.pages.dev',
  '.web.app',
  '.firebaseapp.com',
  '.onrender.com',
  '.workers.dev',
  '.surge.sh',
  '.glitch.me',
]

function extractCleanTarget(urlOrDomain: string): { host: string; fullLower: string } {
  const fullLower = urlOrDomain.trim().toLowerCase()
  try {
    const withProto = fullLower.startsWith('http') ? fullLower : `https://${fullLower}`
    const parsed = new URL(withProto)
    return { host: parsed.hostname.replace(/^www\./, ''), fullLower }
  } catch {
    const host = fullLower.replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '')
    return { host, fullLower }
  }
}

function isOfficialDomain(host: string, officialList?: string[]): boolean {
  if (!officialList || officialList.length === 0) return false
  return officialList.some((official) => host === official || host.endsWith(`.${official}`))
}

/**
 * Classifies any suspicious URL or domain strictly into one of the 3 required threat categories:
 * 1. GAMBLING_BRAND (Illegal gambling/betting operators — never labeled as impersonated brands)
 * 2. CLONE_PLATFORM (Domains with 'clone' or mimicking global tech/entertainment platforms)
 * 3. IMPERSONATED_AUTHORITY (Impersonation of legitimate authorities, banks, e-wallets, utilities)
 */
export function classifyThreatDomain(urlOrDomain: string): {
  group: ThreatGroup
  label: string
  categoryDetail: string
} {
  const { host, fullLower } = extractCleanTarget(urlOrDomain)
  const compact = fullLower.replace(/[-_./]/g, '')

  // Priority 1: Check Illegal Gambling Brands first (e.g. chanlemomo -> Gambling, NOT MoMo impersonation!)
  for (const g of ILLEGAL_GAMBLING_BRANDS) {
    if (fullLower.includes(g.keyword) || compact.includes(g.keyword)) {
      return {
        group: 'GAMBLING_BRAND',
        label: g.displayName,
        categoryDetail: 'Thương hiệu cờ bạc vi phạm pháp luật',
      }
    }
  }

  // Priority 2: Check Vietnamese Authorities, Banks, E-Wallets & Public Services Impersonation
  for (const auth of IMPERSONATED_AUTHORITIES_AND_BRANDS) {
    if ((fullLower.includes(auth.keyword) || compact.includes(auth.keyword)) && !isOfficialDomain(host, auth.officialDomains)) {
      return {
        group: 'IMPERSONATED_AUTHORITY',
        label: auth.displayName,
        categoryDetail: 'Giả mạo thương hiệu & cơ quan chính thống',
      }
    }
  }

  // Priority 3: Check Cloned Official Tech/Global Platforms
  for (const plat of CLONED_OFFICIAL_PLATFORMS) {
    if ((fullLower.includes(plat.keyword) || compact.includes(plat.keyword)) && !isOfficialDomain(host, plat.officialDomains)) {
      return {
        group: 'CLONE_PLATFORM',
        label: plat.displayName,
        categoryDetail: 'Clone web chính thống',
      }
    }
  }

  // Priority 4: Explicit 'clone' keyword or free-hosting phishing deployments (Vercel/Netlify/GitHub Pages from OpenPhish)
  if (CLONE_URL_KEYWORDS.some((kw) => fullLower.includes(kw))) {
    return {
      group: 'CLONE_PLATFORM',
      label: `Clone Giao Diện (${host.split('.')[0].slice(0, 18)})`,
      categoryDetail: 'Clone web chính thống',
    }
  }

  for (const suffix of FREE_HOSTING_CLONE_SUFFIXES) {
    if (host.endsWith(suffix)) {
      const providerName = suffix.replace(/^\./, '').split('.')[0].toUpperCase()
      return {
        group: 'CLONE_PLATFORM',
        label: `Web Clone trên ${providerName}`,
        categoryDetail: 'Clone web chính thống',
      }
    }
  }

  // Priority 5: Generic enterprise/business/bank login phishing fallback
  if (/(bank|pay|wallet|gov|post|tax|invoice|billing|support-partner|verify|auth|login|secure)/.test(fullLower)) {
    return {
      group: 'IMPERSONATED_AUTHORITY',
      label: 'Cổng Thanh Toán / Doanh Nghiệp',
      categoryDetail: 'Giả mạo thương hiệu & cơ quan chính thống',
    }
  }

  return {
    group: 'CLONE_PLATFORM',
    label: 'Web Giả Mạo Giao Diện Quốc Tế',
    categoryDetail: 'Clone web chính thống',
  }
}
