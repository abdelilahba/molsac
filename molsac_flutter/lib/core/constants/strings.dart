class AppStrings {
  // Store Branding
  static const String appName = 'Mol Sac';
  static const String appNameAr = 'مول الصاك';
  static const String storeTagline = 'Maroquinerie & Accessoires de Luxe';
  static const String storeTaglineAr = 'الحقائب والأكسسوارات الفاخرة بتطوان';

  // Contact & Social
  static const String storePhone = '0712-128124';
  static const String storePhoneRaw = '+212712128124';
  static const String whatsappNumber = '212712128124';
  static const String instagramHandle = '@mol_sac44';
  static const String instagramUrl = 'https://instagram.com/mol_sac44';

  // Store Address & Coordinates (Exact GPS)
  static const String storeAddress = 'Kissaria Al Hamama, Magasin N°6, Tétouan, Maroc';
  static const String storeAddressAr = 'قيسارية الحمامة، محل رقم 6، تطوان، المغرب';
  static const double storeLatitude = 35.569764597671984;
  static const double storeLongitude = -5.385411343500036;

  static const String googleMapsDirectionsUrl =
      'https://www.google.com/maps/dir/?api=1&destination=35.569764597671984,-5.385411343500036';
  static const String wazeUrl =
      'https://waze.com/ul?ll=35.569764597671984,-5.385411343500036&navigate=yes';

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
