import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'fr' | 'de' | 'it' | 'ko' | 'pt' | 'ru' | 'es';

export const languageNames: Record<Language, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  ko: '한국어',
  pt: 'Português',
  ru: 'Русский',
  es: 'Español',
};

export const languageFlags: Record<Language, string> = {
  en: '🇺🇸',
  fr: '🇫🇷',
  de: '🇩🇪',
  it: '🇮🇹',
  ko: '🇰🇷',
  pt: '🇧🇷',
  ru: '🇷🇺',
  es: '🇪🇸',
};

// Translation keys type
type TranslationKey = keyof typeof translations.en;

// Translations object
export const translations = {
  en: {
    // Navigation
    'nav.algorithms': 'Algorithms',
    'nav.indicators': 'Indicators',
    'nav.pricing': 'Pricing',
    'nav.help': 'Help',
    'nav.compare': 'Compare',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.profile': 'Profile',
    'nav.cart': 'Cart',
    
    // Homepage
    'home.title': 'Pine Script Algorithm Marketplace',
    'home.subtitle': 'Professional trading algorithms and indicators for TradingView. Enhance your trading strategy with battle-tested Pine Script code.',
    'home.search': 'Search algorithms by name or description...',
    'home.browseByStyle': 'Browse by Trading Style',
    'home.topPerforming': 'Top Performing Algorithms',
    'home.partners': 'Our Partners & Ecosystem',
    'home.partnersSub': 'Trusted by traders worldwide, integrated with leading platforms',
    
    // Trading Styles
    'style.scalping': 'Scalping',
    'style.swingTrading': 'Swing Trading',
    'style.trendFollowing': 'Trend Following',
    'style.meanReversion': 'Mean Reversion',
    'style.breakout': 'Breakout',
    'style.patternRecognition': 'Pattern Recognition',
    
    // Product
    'product.winRate': 'Win Rate',
    'product.profitFactor': 'Profit Factor',
    'product.addToCart': 'Add to Cart',
    'product.viewDetails': 'View Details',
    'product.subscribe': 'Subscribe',
    'product.oneTimePurchase': 'One-Time Purchase',
    'product.sourceCode': 'Source Code',
    
    // Pricing
    'pricing.title': 'Choose Your Plan',
    'pricing.subtitle': 'Get access to professional trading indicators on TradingView',
    'pricing.monthly': 'Monthly',
    'pricing.yearly': 'Yearly',
    'pricing.free': 'Free',
    'pricing.getStarted': 'Get Started',
    'pricing.currentPlan': 'Current Plan',
    'pricing.upgrade': 'Upgrade',
    'pricing.downgrade': 'Downgrade',
    
    // Troubleshooting
    'troubleshooting.title': 'Troubleshooting Guide',
    'troubleshooting.subtitle': 'Having issues with our indicators on TradingView? Find solutions to common problems below.',
    'troubleshooting.search': 'Search issues...',
    'troubleshooting.expandAll': 'Expand All',
    'troubleshooting.collapseAll': 'Collapse All',
    'troubleshooting.wasHelpful': 'Was this helpful?',
    'troubleshooting.yes': 'Yes',
    'troubleshooting.no': 'No',
    'troubleshooting.thankYou': 'Thank you for your feedback!',
    'troubleshooting.contactSupport': 'Contact Support',
    'troubleshooting.stillNeedHelp': 'Still Need Help?',
    
    // Contact Form
    'contact.title': 'Contact Us',
    'contact.name': 'Name',
    'contact.email': 'Email',
    'contact.subject': 'Subject',
    'contact.message': 'Message',
    'contact.send': 'Send Message',
    'contact.sending': 'Sending...',
    'contact.success': 'Message sent successfully!',
    'contact.error': 'Failed to send message. Please try again.',
    'contact.describeProblem': 'Please describe your problem',
    
    // Footer
    'footer.quickLinks': 'Quick Links',
    'footer.legal': 'Legal',
    'footer.partners': 'Partners',
    'footer.termsOfService': 'Terms of Service',
    'footer.privacyPolicy': 'Privacy Policy',
    'footer.disclosures': 'Legal Disclosures',
    'footer.manageCookies': 'Manage Cookies',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.retry': 'Retry',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.submit': 'Submit',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.learnMore': 'Learn More',
    'common.getStarted': 'Get Started',
    'common.viewAll': 'View All',
  },
  fr: {
    // Navigation
    'nav.algorithms': 'Algorithmes',
    'nav.indicators': 'Indicateurs',
    'nav.pricing': 'Tarifs',
    'nav.help': 'Aide',
    'nav.compare': 'Comparer',
    'nav.login': 'Connexion',
    'nav.logout': 'Déconnexion',
    'nav.profile': 'Profil',
    'nav.cart': 'Panier',
    
    // Homepage
    'home.title': 'Marché d\'Algorithmes Pine Script',
    'home.subtitle': 'Algorithmes et indicateurs de trading professionnels pour TradingView. Améliorez votre stratégie de trading avec du code Pine Script éprouvé.',
    'home.search': 'Rechercher des algorithmes par nom ou description...',
    'home.browseByStyle': 'Parcourir par Style de Trading',
    'home.topPerforming': 'Algorithmes les Plus Performants',
    'home.partners': 'Nos Partenaires et Écosystème',
    'home.partnersSub': 'Approuvé par les traders du monde entier, intégré aux principales plateformes',
    
    // Trading Styles
    'style.scalping': 'Scalping',
    'style.swingTrading': 'Swing Trading',
    'style.trendFollowing': 'Suivi de Tendance',
    'style.meanReversion': 'Retour à la Moyenne',
    'style.breakout': 'Cassure',
    'style.patternRecognition': 'Reconnaissance de Motifs',
    
    // Product
    'product.winRate': 'Taux de Réussite',
    'product.profitFactor': 'Facteur de Profit',
    'product.addToCart': 'Ajouter au Panier',
    'product.viewDetails': 'Voir les Détails',
    'product.subscribe': 'S\'abonner',
    'product.oneTimePurchase': 'Achat Unique',
    'product.sourceCode': 'Code Source',
    
    // Pricing
    'pricing.title': 'Choisissez Votre Plan',
    'pricing.subtitle': 'Accédez aux indicateurs de trading professionnels sur TradingView',
    'pricing.monthly': 'Mensuel',
    'pricing.yearly': 'Annuel',
    'pricing.free': 'Gratuit',
    'pricing.getStarted': 'Commencer',
    'pricing.currentPlan': 'Plan Actuel',
    'pricing.upgrade': 'Mettre à Niveau',
    'pricing.downgrade': 'Rétrograder',
    
    // Troubleshooting
    'troubleshooting.title': 'Guide de Dépannage',
    'troubleshooting.subtitle': 'Des problèmes avec nos indicateurs sur TradingView? Trouvez des solutions aux problèmes courants ci-dessous.',
    'troubleshooting.search': 'Rechercher des problèmes...',
    'troubleshooting.expandAll': 'Tout Développer',
    'troubleshooting.collapseAll': 'Tout Réduire',
    'troubleshooting.wasHelpful': 'Cela vous a-t-il aidé?',
    'troubleshooting.yes': 'Oui',
    'troubleshooting.no': 'Non',
    'troubleshooting.thankYou': 'Merci pour votre retour!',
    'troubleshooting.contactSupport': 'Contacter le Support',
    'troubleshooting.stillNeedHelp': 'Besoin d\'Aide Supplémentaire?',
    
    // Contact Form
    'contact.title': 'Contactez-Nous',
    'contact.name': 'Nom',
    'contact.email': 'Email',
    'contact.subject': 'Sujet',
    'contact.message': 'Message',
    'contact.send': 'Envoyer le Message',
    'contact.sending': 'Envoi en cours...',
    'contact.success': 'Message envoyé avec succès!',
    'contact.error': 'Échec de l\'envoi. Veuillez réessayer.',
    'contact.describeProblem': 'Veuillez décrire votre problème',
    
    // Footer
    'footer.quickLinks': 'Liens Rapides',
    'footer.legal': 'Mentions Légales',
    'footer.partners': 'Partenaires',
    'footer.termsOfService': 'Conditions d\'Utilisation',
    'footer.privacyPolicy': 'Politique de Confidentialité',
    'footer.disclosures': 'Mentions Légales',
    'footer.manageCookies': 'Gérer les Cookies',
    
    // Common
    'common.loading': 'Chargement...',
    'common.error': 'Une erreur s\'est produite',
    'common.retry': 'Réessayer',
    'common.cancel': 'Annuler',
    'common.save': 'Enregistrer',
    'common.submit': 'Soumettre',
    'common.close': 'Fermer',
    'common.back': 'Retour',
    'common.next': 'Suivant',
    'common.learnMore': 'En Savoir Plus',
    'common.getStarted': 'Commencer',
    'common.viewAll': 'Voir Tout',
  },
  de: {
    // Navigation
    'nav.algorithms': 'Algorithmen',
    'nav.indicators': 'Indikatoren',
    'nav.pricing': 'Preise',
    'nav.help': 'Hilfe',
    'nav.compare': 'Vergleichen',
    'nav.login': 'Anmelden',
    'nav.logout': 'Abmelden',
    'nav.profile': 'Profil',
    'nav.cart': 'Warenkorb',
    
    // Homepage
    'home.title': 'Pine Script Algorithmus Marktplatz',
    'home.subtitle': 'Professionelle Trading-Algorithmen und Indikatoren für TradingView. Verbessern Sie Ihre Handelsstrategie mit bewährtem Pine Script Code.',
    'home.search': 'Algorithmen nach Name oder Beschreibung suchen...',
    'home.browseByStyle': 'Nach Handelsstil Durchsuchen',
    'home.topPerforming': 'Top-Performing Algorithmen',
    'home.partners': 'Unsere Partner & Ökosystem',
    'home.partnersSub': 'Weltweit von Händlern vertraut, integriert mit führenden Plattformen',
    
    // Trading Styles
    'style.scalping': 'Scalping',
    'style.swingTrading': 'Swing Trading',
    'style.trendFollowing': 'Trendfolge',
    'style.meanReversion': 'Mean Reversion',
    'style.breakout': 'Ausbruch',
    'style.patternRecognition': 'Mustererkennung',
    
    // Product
    'product.winRate': 'Gewinnrate',
    'product.profitFactor': 'Profitfaktor',
    'product.addToCart': 'In den Warenkorb',
    'product.viewDetails': 'Details Anzeigen',
    'product.subscribe': 'Abonnieren',
    'product.oneTimePurchase': 'Einmalkauf',
    'product.sourceCode': 'Quellcode',
    
    // Pricing
    'pricing.title': 'Wählen Sie Ihren Plan',
    'pricing.subtitle': 'Erhalten Sie Zugang zu professionellen Trading-Indikatoren auf TradingView',
    'pricing.monthly': 'Monatlich',
    'pricing.yearly': 'Jährlich',
    'pricing.free': 'Kostenlos',
    'pricing.getStarted': 'Loslegen',
    'pricing.currentPlan': 'Aktueller Plan',
    'pricing.upgrade': 'Upgrade',
    'pricing.downgrade': 'Downgrade',
    
    // Troubleshooting
    'troubleshooting.title': 'Fehlerbehebung',
    'troubleshooting.subtitle': 'Probleme mit unseren Indikatoren auf TradingView? Finden Sie unten Lösungen für häufige Probleme.',
    'troubleshooting.search': 'Probleme suchen...',
    'troubleshooting.expandAll': 'Alle Erweitern',
    'troubleshooting.collapseAll': 'Alle Reduzieren',
    'troubleshooting.wasHelpful': 'War das hilfreich?',
    'troubleshooting.yes': 'Ja',
    'troubleshooting.no': 'Nein',
    'troubleshooting.thankYou': 'Danke für Ihr Feedback!',
    'troubleshooting.contactSupport': 'Support Kontaktieren',
    'troubleshooting.stillNeedHelp': 'Noch Hilfe Benötigt?',
    
    // Contact Form
    'contact.title': 'Kontaktieren Sie Uns',
    'contact.name': 'Name',
    'contact.email': 'E-Mail',
    'contact.subject': 'Betreff',
    'contact.message': 'Nachricht',
    'contact.send': 'Nachricht Senden',
    'contact.sending': 'Wird gesendet...',
    'contact.success': 'Nachricht erfolgreich gesendet!',
    'contact.error': 'Senden fehlgeschlagen. Bitte versuchen Sie es erneut.',
    'contact.describeProblem': 'Bitte beschreiben Sie Ihr Problem',
    
    // Footer
    'footer.quickLinks': 'Schnelllinks',
    'footer.legal': 'Rechtliches',
    'footer.partners': 'Partner',
    'footer.termsOfService': 'Nutzungsbedingungen',
    'footer.privacyPolicy': 'Datenschutzrichtlinie',
    'footer.disclosures': 'Rechtliche Hinweise',
    'footer.manageCookies': 'Cookies Verwalten',
    
    // Common
    'common.loading': 'Laden...',
    'common.error': 'Ein Fehler ist aufgetreten',
    'common.retry': 'Erneut Versuchen',
    'common.cancel': 'Abbrechen',
    'common.save': 'Speichern',
    'common.submit': 'Absenden',
    'common.close': 'Schließen',
    'common.back': 'Zurück',
    'common.next': 'Weiter',
    'common.learnMore': 'Mehr Erfahren',
    'common.getStarted': 'Loslegen',
    'common.viewAll': 'Alle Anzeigen',
  },
  it: {
    // Navigation
    'nav.algorithms': 'Algoritmi',
    'nav.indicators': 'Indicatori',
    'nav.pricing': 'Prezzi',
    'nav.help': 'Aiuto',
    'nav.compare': 'Confronta',
    'nav.login': 'Accedi',
    'nav.logout': 'Esci',
    'nav.profile': 'Profilo',
    'nav.cart': 'Carrello',
    
    // Homepage
    'home.title': 'Marketplace Algoritmi Pine Script',
    'home.subtitle': 'Algoritmi e indicatori di trading professionali per TradingView. Migliora la tua strategia di trading con codice Pine Script testato.',
    'home.search': 'Cerca algoritmi per nome o descrizione...',
    'home.browseByStyle': 'Sfoglia per Stile di Trading',
    'home.topPerforming': 'Algoritmi Più Performanti',
    'home.partners': 'I Nostri Partner ed Ecosistema',
    'home.partnersSub': 'Fidato dai trader di tutto il mondo, integrato con le principali piattaforme',
    
    // Trading Styles
    'style.scalping': 'Scalping',
    'style.swingTrading': 'Swing Trading',
    'style.trendFollowing': 'Trend Following',
    'style.meanReversion': 'Mean Reversion',
    'style.breakout': 'Breakout',
    'style.patternRecognition': 'Riconoscimento Pattern',
    
    // Product
    'product.winRate': 'Tasso di Vincita',
    'product.profitFactor': 'Fattore di Profitto',
    'product.addToCart': 'Aggiungi al Carrello',
    'product.viewDetails': 'Vedi Dettagli',
    'product.subscribe': 'Abbonati',
    'product.oneTimePurchase': 'Acquisto Singolo',
    'product.sourceCode': 'Codice Sorgente',
    
    // Pricing
    'pricing.title': 'Scegli il Tuo Piano',
    'pricing.subtitle': 'Ottieni accesso agli indicatori di trading professionali su TradingView',
    'pricing.monthly': 'Mensile',
    'pricing.yearly': 'Annuale',
    'pricing.free': 'Gratuito',
    'pricing.getStarted': 'Inizia',
    'pricing.currentPlan': 'Piano Attuale',
    'pricing.upgrade': 'Upgrade',
    'pricing.downgrade': 'Downgrade',
    
    // Troubleshooting
    'troubleshooting.title': 'Guida alla Risoluzione dei Problemi',
    'troubleshooting.subtitle': 'Problemi con i nostri indicatori su TradingView? Trova soluzioni ai problemi comuni qui sotto.',
    'troubleshooting.search': 'Cerca problemi...',
    'troubleshooting.expandAll': 'Espandi Tutto',
    'troubleshooting.collapseAll': 'Comprimi Tutto',
    'troubleshooting.wasHelpful': 'È stato utile?',
    'troubleshooting.yes': 'Sì',
    'troubleshooting.no': 'No',
    'troubleshooting.thankYou': 'Grazie per il tuo feedback!',
    'troubleshooting.contactSupport': 'Contatta il Supporto',
    'troubleshooting.stillNeedHelp': 'Hai Ancora Bisogno di Aiuto?',
    
    // Contact Form
    'contact.title': 'Contattaci',
    'contact.name': 'Nome',
    'contact.email': 'Email',
    'contact.subject': 'Oggetto',
    'contact.message': 'Messaggio',
    'contact.send': 'Invia Messaggio',
    'contact.sending': 'Invio in corso...',
    'contact.success': 'Messaggio inviato con successo!',
    'contact.error': 'Invio fallito. Riprova.',
    'contact.describeProblem': 'Per favore descrivi il tuo problema',
    
    // Footer
    'footer.quickLinks': 'Link Rapidi',
    'footer.legal': 'Legale',
    'footer.partners': 'Partner',
    'footer.termsOfService': 'Termini di Servizio',
    'footer.privacyPolicy': 'Informativa sulla Privacy',
    'footer.disclosures': 'Informative Legali',
    'footer.manageCookies': 'Gestisci Cookie',
    
    // Common
    'common.loading': 'Caricamento...',
    'common.error': 'Si è verificato un errore',
    'common.retry': 'Riprova',
    'common.cancel': 'Annulla',
    'common.save': 'Salva',
    'common.submit': 'Invia',
    'common.close': 'Chiudi',
    'common.back': 'Indietro',
    'common.next': 'Avanti',
    'common.learnMore': 'Scopri di Più',
    'common.getStarted': 'Inizia',
    'common.viewAll': 'Vedi Tutto',
  },
  ko: {
    // Navigation
    'nav.algorithms': '알고리즘',
    'nav.indicators': '지표',
    'nav.pricing': '가격',
    'nav.help': '도움말',
    'nav.compare': '비교',
    'nav.login': '로그인',
    'nav.logout': '로그아웃',
    'nav.profile': '프로필',
    'nav.cart': '장바구니',
    
    // Homepage
    'home.title': 'Pine Script 알고리즘 마켓플레이스',
    'home.subtitle': 'TradingView를 위한 전문 트레이딩 알고리즘 및 지표. 검증된 Pine Script 코드로 트레이딩 전략을 향상시키세요.',
    'home.search': '이름 또는 설명으로 알고리즘 검색...',
    'home.browseByStyle': '트레이딩 스타일별 찾아보기',
    'home.topPerforming': '최고 성과 알고리즘',
    'home.partners': '파트너 및 생태계',
    'home.partnersSub': '전 세계 트레이더들의 신뢰, 주요 플랫폼과 통합',
    
    // Trading Styles
    'style.scalping': '스캘핑',
    'style.swingTrading': '스윙 트레이딩',
    'style.trendFollowing': '추세 추종',
    'style.meanReversion': '평균 회귀',
    'style.breakout': '돌파',
    'style.patternRecognition': '패턴 인식',
    
    // Product
    'product.winRate': '승률',
    'product.profitFactor': '수익 팩터',
    'product.addToCart': '장바구니에 추가',
    'product.viewDetails': '상세 보기',
    'product.subscribe': '구독',
    'product.oneTimePurchase': '일회성 구매',
    'product.sourceCode': '소스 코드',
    
    // Pricing
    'pricing.title': '플랜 선택',
    'pricing.subtitle': 'TradingView에서 전문 트레이딩 지표에 접근하세요',
    'pricing.monthly': '월간',
    'pricing.yearly': '연간',
    'pricing.free': '무료',
    'pricing.getStarted': '시작하기',
    'pricing.currentPlan': '현재 플랜',
    'pricing.upgrade': '업그레이드',
    'pricing.downgrade': '다운그레이드',
    
    // Troubleshooting
    'troubleshooting.title': '문제 해결 가이드',
    'troubleshooting.subtitle': 'TradingView에서 지표에 문제가 있으신가요? 아래에서 일반적인 문제에 대한 해결책을 찾아보세요.',
    'troubleshooting.search': '문제 검색...',
    'troubleshooting.expandAll': '모두 펼치기',
    'troubleshooting.collapseAll': '모두 접기',
    'troubleshooting.wasHelpful': '도움이 되셨나요?',
    'troubleshooting.yes': '예',
    'troubleshooting.no': '아니오',
    'troubleshooting.thankYou': '피드백 감사합니다!',
    'troubleshooting.contactSupport': '지원 문의',
    'troubleshooting.stillNeedHelp': '추가 도움이 필요하신가요?',
    
    // Contact Form
    'contact.title': '문의하기',
    'contact.name': '이름',
    'contact.email': '이메일',
    'contact.subject': '제목',
    'contact.message': '메시지',
    'contact.send': '메시지 보내기',
    'contact.sending': '전송 중...',
    'contact.success': '메시지가 성공적으로 전송되었습니다!',
    'contact.error': '전송 실패. 다시 시도해 주세요.',
    'contact.describeProblem': '문제를 설명해 주세요',
    
    // Footer
    'footer.quickLinks': '빠른 링크',
    'footer.legal': '법적 고지',
    'footer.partners': '파트너',
    'footer.termsOfService': '이용약관',
    'footer.privacyPolicy': '개인정보처리방침',
    'footer.disclosures': '법적 공시',
    'footer.manageCookies': '쿠키 관리',
    
    // Common
    'common.loading': '로딩 중...',
    'common.error': '오류가 발생했습니다',
    'common.retry': '다시 시도',
    'common.cancel': '취소',
    'common.save': '저장',
    'common.submit': '제출',
    'common.close': '닫기',
    'common.back': '뒤로',
    'common.next': '다음',
    'common.learnMore': '더 알아보기',
    'common.getStarted': '시작하기',
    'common.viewAll': '모두 보기',
  },
  pt: {
    // Navigation
    'nav.algorithms': 'Algoritmos',
    'nav.indicators': 'Indicadores',
    'nav.pricing': 'Preços',
    'nav.help': 'Ajuda',
    'nav.compare': 'Comparar',
    'nav.login': 'Entrar',
    'nav.logout': 'Sair',
    'nav.profile': 'Perfil',
    'nav.cart': 'Carrinho',
    
    // Homepage
    'home.title': 'Marketplace de Algoritmos Pine Script',
    'home.subtitle': 'Algoritmos e indicadores de trading profissionais para TradingView. Melhore sua estratégia de trading com código Pine Script testado.',
    'home.search': 'Buscar algoritmos por nome ou descrição...',
    'home.browseByStyle': 'Navegar por Estilo de Trading',
    'home.topPerforming': 'Algoritmos de Melhor Desempenho',
    'home.partners': 'Nossos Parceiros e Ecossistema',
    'home.partnersSub': 'Confiado por traders em todo o mundo, integrado com plataformas líderes',
    
    // Trading Styles
    'style.scalping': 'Scalping',
    'style.swingTrading': 'Swing Trading',
    'style.trendFollowing': 'Seguimento de Tendência',
    'style.meanReversion': 'Reversão à Média',
    'style.breakout': 'Rompimento',
    'style.patternRecognition': 'Reconhecimento de Padrões',
    
    // Product
    'product.winRate': 'Taxa de Acerto',
    'product.profitFactor': 'Fator de Lucro',
    'product.addToCart': 'Adicionar ao Carrinho',
    'product.viewDetails': 'Ver Detalhes',
    'product.subscribe': 'Assinar',
    'product.oneTimePurchase': 'Compra Única',
    'product.sourceCode': 'Código Fonte',
    
    // Pricing
    'pricing.title': 'Escolha Seu Plano',
    'pricing.subtitle': 'Obtenha acesso a indicadores de trading profissionais no TradingView',
    'pricing.monthly': 'Mensal',
    'pricing.yearly': 'Anual',
    'pricing.free': 'Grátis',
    'pricing.getStarted': 'Começar',
    'pricing.currentPlan': 'Plano Atual',
    'pricing.upgrade': 'Upgrade',
    'pricing.downgrade': 'Downgrade',
    
    // Troubleshooting
    'troubleshooting.title': 'Guia de Solução de Problemas',
    'troubleshooting.subtitle': 'Problemas com nossos indicadores no TradingView? Encontre soluções para problemas comuns abaixo.',
    'troubleshooting.search': 'Buscar problemas...',
    'troubleshooting.expandAll': 'Expandir Tudo',
    'troubleshooting.collapseAll': 'Recolher Tudo',
    'troubleshooting.wasHelpful': 'Isso foi útil?',
    'troubleshooting.yes': 'Sim',
    'troubleshooting.no': 'Não',
    'troubleshooting.thankYou': 'Obrigado pelo seu feedback!',
    'troubleshooting.contactSupport': 'Contatar Suporte',
    'troubleshooting.stillNeedHelp': 'Ainda Precisa de Ajuda?',
    
    // Contact Form
    'contact.title': 'Fale Conosco',
    'contact.name': 'Nome',
    'contact.email': 'Email',
    'contact.subject': 'Assunto',
    'contact.message': 'Mensagem',
    'contact.send': 'Enviar Mensagem',
    'contact.sending': 'Enviando...',
    'contact.success': 'Mensagem enviada com sucesso!',
    'contact.error': 'Falha ao enviar. Por favor, tente novamente.',
    'contact.describeProblem': 'Por favor, descreva seu problema',
    
    // Footer
    'footer.quickLinks': 'Links Rápidos',
    'footer.legal': 'Legal',
    'footer.partners': 'Parceiros',
    'footer.termsOfService': 'Termos de Serviço',
    'footer.privacyPolicy': 'Política de Privacidade',
    'footer.disclosures': 'Divulgações Legais',
    'footer.manageCookies': 'Gerenciar Cookies',
    
    // Common
    'common.loading': 'Carregando...',
    'common.error': 'Ocorreu um erro',
    'common.retry': 'Tentar Novamente',
    'common.cancel': 'Cancelar',
    'common.save': 'Salvar',
    'common.submit': 'Enviar',
    'common.close': 'Fechar',
    'common.back': 'Voltar',
    'common.next': 'Próximo',
    'common.learnMore': 'Saiba Mais',
    'common.getStarted': 'Começar',
    'common.viewAll': 'Ver Tudo',
  },
  ru: {
    // Navigation
    'nav.algorithms': 'Алгоритмы',
    'nav.indicators': 'Индикаторы',
    'nav.pricing': 'Цены',
    'nav.help': 'Помощь',
    'nav.compare': 'Сравнить',
    'nav.login': 'Войти',
    'nav.logout': 'Выйти',
    'nav.profile': 'Профиль',
    'nav.cart': 'Корзина',
    
    // Homepage
    'home.title': 'Маркетплейс Алгоритмов Pine Script',
    'home.subtitle': 'Профессиональные торговые алгоритмы и индикаторы для TradingView. Улучшите свою торговую стратегию с проверенным кодом Pine Script.',
    'home.search': 'Поиск алгоритмов по названию или описанию...',
    'home.browseByStyle': 'Просмотр по Стилю Торговли',
    'home.topPerforming': 'Лучшие Алгоритмы',
    'home.partners': 'Наши Партнеры и Экосистема',
    'home.partnersSub': 'Доверие трейдеров по всему миру, интеграция с ведущими платформами',
    
    // Trading Styles
    'style.scalping': 'Скальпинг',
    'style.swingTrading': 'Свинг-Трейдинг',
    'style.trendFollowing': 'Следование Тренду',
    'style.meanReversion': 'Возврат к Среднему',
    'style.breakout': 'Пробой',
    'style.patternRecognition': 'Распознавание Паттернов',
    
    // Product
    'product.winRate': 'Процент Побед',
    'product.profitFactor': 'Фактор Прибыли',
    'product.addToCart': 'В Корзину',
    'product.viewDetails': 'Подробнее',
    'product.subscribe': 'Подписаться',
    'product.oneTimePurchase': 'Разовая Покупка',
    'product.sourceCode': 'Исходный Код',
    
    // Pricing
    'pricing.title': 'Выберите План',
    'pricing.subtitle': 'Получите доступ к профессиональным торговым индикаторам на TradingView',
    'pricing.monthly': 'Ежемесячно',
    'pricing.yearly': 'Ежегодно',
    'pricing.free': 'Бесплатно',
    'pricing.getStarted': 'Начать',
    'pricing.currentPlan': 'Текущий План',
    'pricing.upgrade': 'Улучшить',
    'pricing.downgrade': 'Понизить',
    
    // Troubleshooting
    'troubleshooting.title': 'Руководство по Устранению Неполадок',
    'troubleshooting.subtitle': 'Проблемы с нашими индикаторами на TradingView? Найдите решения распространенных проблем ниже.',
    'troubleshooting.search': 'Поиск проблем...',
    'troubleshooting.expandAll': 'Развернуть Все',
    'troubleshooting.collapseAll': 'Свернуть Все',
    'troubleshooting.wasHelpful': 'Это было полезно?',
    'troubleshooting.yes': 'Да',
    'troubleshooting.no': 'Нет',
    'troubleshooting.thankYou': 'Спасибо за отзыв!',
    'troubleshooting.contactSupport': 'Связаться с Поддержкой',
    'troubleshooting.stillNeedHelp': 'Нужна Дополнительная Помощь?',
    
    // Contact Form
    'contact.title': 'Свяжитесь с Нами',
    'contact.name': 'Имя',
    'contact.email': 'Email',
    'contact.subject': 'Тема',
    'contact.message': 'Сообщение',
    'contact.send': 'Отправить Сообщение',
    'contact.sending': 'Отправка...',
    'contact.success': 'Сообщение успешно отправлено!',
    'contact.error': 'Ошибка отправки. Пожалуйста, попробуйте снова.',
    'contact.describeProblem': 'Пожалуйста, опишите вашу проблему',
    
    // Footer
    'footer.quickLinks': 'Быстрые Ссылки',
    'footer.legal': 'Правовая Информация',
    'footer.partners': 'Партнеры',
    'footer.termsOfService': 'Условия Использования',
    'footer.privacyPolicy': 'Политика Конфиденциальности',
    'footer.disclosures': 'Правовые Раскрытия',
    'footer.manageCookies': 'Управление Cookies',
    
    // Common
    'common.loading': 'Загрузка...',
    'common.error': 'Произошла ошибка',
    'common.retry': 'Повторить',
    'common.cancel': 'Отмена',
    'common.save': 'Сохранить',
    'common.submit': 'Отправить',
    'common.close': 'Закрыть',
    'common.back': 'Назад',
    'common.next': 'Далее',
    'common.learnMore': 'Узнать Больше',
    'common.getStarted': 'Начать',
    'common.viewAll': 'Смотреть Все',
  },
  es: {
    // Navigation
    'nav.algorithms': 'Algoritmos',
    'nav.indicators': 'Indicadores',
    'nav.pricing': 'Precios',
    'nav.help': 'Ayuda',
    'nav.compare': 'Comparar',
    'nav.login': 'Iniciar Sesión',
    'nav.logout': 'Cerrar Sesión',
    'nav.profile': 'Perfil',
    'nav.cart': 'Carrito',
    
    // Homepage
    'home.title': 'Mercado de Algoritmos Pine Script',
    'home.subtitle': 'Algoritmos e indicadores de trading profesionales para TradingView. Mejora tu estrategia de trading con código Pine Script probado.',
    'home.search': 'Buscar algoritmos por nombre o descripción...',
    'home.browseByStyle': 'Explorar por Estilo de Trading',
    'home.topPerforming': 'Algoritmos de Mejor Rendimiento',
    'home.partners': 'Nuestros Socios y Ecosistema',
    'home.partnersSub': 'Confiado por traders de todo el mundo, integrado con plataformas líderes',
    
    // Trading Styles
    'style.scalping': 'Scalping',
    'style.swingTrading': 'Swing Trading',
    'style.trendFollowing': 'Seguimiento de Tendencia',
    'style.meanReversion': 'Reversión a la Media',
    'style.breakout': 'Ruptura',
    'style.patternRecognition': 'Reconocimiento de Patrones',
    
    // Product
    'product.winRate': 'Tasa de Éxito',
    'product.profitFactor': 'Factor de Beneficio',
    'product.addToCart': 'Añadir al Carrito',
    'product.viewDetails': 'Ver Detalles',
    'product.subscribe': 'Suscribirse',
    'product.oneTimePurchase': 'Compra Única',
    'product.sourceCode': 'Código Fuente',
    
    // Pricing
    'pricing.title': 'Elige Tu Plan',
    'pricing.subtitle': 'Obtén acceso a indicadores de trading profesionales en TradingView',
    'pricing.monthly': 'Mensual',
    'pricing.yearly': 'Anual',
    'pricing.free': 'Gratis',
    'pricing.getStarted': 'Comenzar',
    'pricing.currentPlan': 'Plan Actual',
    'pricing.upgrade': 'Mejorar',
    'pricing.downgrade': 'Reducir',
    
    // Troubleshooting
    'troubleshooting.title': 'Guía de Solución de Problemas',
    'troubleshooting.subtitle': '¿Problemas con nuestros indicadores en TradingView? Encuentra soluciones a problemas comunes a continuación.',
    'troubleshooting.search': 'Buscar problemas...',
    'troubleshooting.expandAll': 'Expandir Todo',
    'troubleshooting.collapseAll': 'Contraer Todo',
    'troubleshooting.wasHelpful': '¿Fue útil?',
    'troubleshooting.yes': 'Sí',
    'troubleshooting.no': 'No',
    'troubleshooting.thankYou': '¡Gracias por tu comentario!',
    'troubleshooting.contactSupport': 'Contactar Soporte',
    'troubleshooting.stillNeedHelp': '¿Aún Necesitas Ayuda?',
    
    // Contact Form
    'contact.title': 'Contáctanos',
    'contact.name': 'Nombre',
    'contact.email': 'Correo Electrónico',
    'contact.subject': 'Asunto',
    'contact.message': 'Mensaje',
    'contact.send': 'Enviar Mensaje',
    'contact.sending': 'Enviando...',
    'contact.success': '¡Mensaje enviado con éxito!',
    'contact.error': 'Error al enviar. Por favor, inténtalo de nuevo.',
    'contact.describeProblem': 'Por favor, describe tu problema',
    
    // Footer
    'footer.quickLinks': 'Enlaces Rápidos',
    'footer.legal': 'Legal',
    'footer.partners': 'Socios',
    'footer.termsOfService': 'Términos de Servicio',
    'footer.privacyPolicy': 'Política de Privacidad',
    'footer.disclosures': 'Divulgaciones Legales',
    'footer.manageCookies': 'Gestionar Cookies',
    
    // Common
    'common.loading': 'Cargando...',
    'common.error': 'Ocurrió un error',
    'common.retry': 'Reintentar',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.submit': 'Enviar',
    'common.close': 'Cerrar',
    'common.back': 'Atrás',
    'common.next': 'Siguiente',
    'common.learnMore': 'Saber Más',
    'common.getStarted': 'Comenzar',
    'common.viewAll': 'Ver Todo',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preferred-language');
      if (saved && saved in translations) {
        return saved as Language;
      }
    }
    return 'en';
  });

  useEffect(() => {
    localStorage.setItem('preferred-language', language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    const langTranslations = translations[language] as Record<string, string>;
    const enTranslations = translations.en as Record<string, string>;
    return langTranslations[key] || enTranslations[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
