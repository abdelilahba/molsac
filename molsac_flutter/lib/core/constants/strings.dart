class AppStrings {
  // Store Branding
  static const String appName = 'Boutique Bidan';
  static const String appNameAr = 'بوتيك بيدان';
  static const String storeTagline = 'Maroquinerie & Luxe En Ligne';
  static const String storeTaglineAr = 'الحقائب والأكسسوارات الفاخرة • متجر إلكتروني';

  // Contact & Social
  static const String storePhone = '0712-128124';
  static const String storePhoneRaw = '+212712128124';
  static const String whatsappNumber = '212712128124';
  static const String instagramHandle = '@boutique.bidan';
  static const String instagramUrl = 'https://instagram.com/boutique.bidan';

  // Store Mode (100% Online / Virtual Stock)
  static const String storeMode = 'Boutique 100% En Ligne • Livraison Maroc';
  static const String storeModeAr = 'متجر إلكتروني 100% • توصيل لجميع مدن المغرب';

  // API Configuration
  // Default to localhost for web/iOS emulator; 10.0.2.2 for Android emulator
  static const String defaultBaseUrl = 'http://localhost:3000';
  static const String defaultAndroidEmulatorUrl = 'http://10.0.2.2:3000';

  // Categories
  static const Map<String, String> categories = {
    'ALL': 'Tous / الكل',
    'SAC': 'Sacs / حقائب',
    'CHAUSSURE': 'Chaussures / أحذية',
    'CHALE': 'Châles / شالات',
    'FOULARD': 'Foulards / فولار',
    'ACCESSOIRE': 'Accessoires / أكسسوارات',
  };
}
