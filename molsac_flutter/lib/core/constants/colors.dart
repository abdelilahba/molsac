import 'package:flutter/material.dart';

class AppColors {
  // Brand luxury golds
  static const Color gold = Color(0xFFD4AF37);
  static const Color goldLight = Color(0xFFF3E5AB);
  static const Color goldDark = Color(0xFFA88924);
  static const Color goldMetallic = Color(0xFFC5A059);

  // Backgrounds & Surfaces (Luxury Dark)
  static const Color background = Color(0xFF0D0A08);
  static const Color surface = Color(0xFF16120F);
  static const Color card = Color(0xFF1F1A17);
  static const Color cardBorder = Color(0x33D4AF37); // 20% opacity gold

  // Text Colors
  static const Color textPrimary = Color(0xFFFDFBF7);
  static const Color textSecondary = Color(0xFFB5A99A);
  static const Color textMuted = Color(0xFF756C62);

  // Status & Accents
  static const Color success = Color(0xFF2E7D32);
  static const Color error = Color(0xFFD32F2F);
  static const Color warning = Color(0xFFED6C02);
  static const Color whatsapp = Color(0xFF25D366);

  // Luxury Gradients
  static const LinearGradient goldGradient = LinearGradient(
    colors: [Color(0xFFF3E5AB), Color(0xFFD4AF37), Color(0xFFA88924)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient darkCardGradient = LinearGradient(
    colors: [Color(0xFF221C18), Color(0xFF16120F)],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );
}
