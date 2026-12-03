import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import '../core/constants/colors.dart';
import '../core/constants/strings.dart';
import '../services/whatsapp_service.dart';
import '../widgets/gold_button.dart';

class StoreLocationScreen extends StatelessWidget {
  const StoreLocationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        title: const Text(
          'Notre Boutique / المحل بتطوان',
          style: TextStyle(color: AppColors.gold, fontWeight: FontWeight.bold, fontSize: 18),
        ),
        centerTitle: true,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Store Hero Card
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF28201A), Color(0xFF16120F)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AppColors.gold.withValues(alpha: 0.4)),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.5),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                children: [
                  Container(
                    width: 80,
                    height: 80,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: AppColors.gold, width: 2),
                      color: Colors.black38,
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.gold.withValues(alpha: 0.2),
                          blurRadius: 12,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    padding: const EdgeInsets.all(4),
                    child: ClipOval(
                      child: Image.asset(
                        'assets/images/logo.png',
                        fit: BoxFit.cover,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    AppStrings.appNameAr,
                    style: TextStyle(
                      color: AppColors.gold,
                      fontSize: 26,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const Text(
                    AppStrings.appName,
                    style: TextStyle(
                      color: AppColors.goldLight,
                      fontSize: 14,
                      letterSpacing: 2,
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'قيسارية الحمامة، محل رقم 6، تطوان، المغرب',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Kissaria Al Hamama, Magasin N°6, Tétouan',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: AppColors.textSecondary,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Exact Coordinates Display
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: AppColors.card,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: const Row(
                children: [
                  Icon(Icons.gps_fixed, color: AppColors.gold, size: 20),
                  SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'الإحداثيات الدقيقة (GPS)',
                          style: TextStyle(color: AppColors.textMuted, fontSize: 11),
                        ),
                        Text(
                          '${AppStrings.storeLatitude}, ${AppStrings.storeLongitude}',
                          style: TextStyle(
                            color: AppColors.goldLight,
                            fontFamily: 'monospace',
                            fontSize: 13,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // GPS Navigation Buttons
            GoldButton(
              text: 'Ouvrir dans Google Maps / خريطة',
              icon: Icons.map_outlined,
              onPressed: () => WhatsAppService.openGoogleMaps(),
            ),
            const SizedBox(height: 10),

            GoldButton(
              text: 'Naviguer avec Waze / إتجاهات Waze',
              icon: Icons.navigation_outlined,
              isOutlined: true,
              onPressed: () => WhatsAppService.openWaze(),
            ),
            const SizedBox(height: 24),

            // Contact Direct Actions
            const Text(
              'Contact & Réseaux / للتواصل معنا',
              style: TextStyle(
                color: AppColors.gold,
                fontSize: 16,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),

            _ContactCard(
              icon: Icons.phone_in_talk,
              title: 'Appel Téléphonique / إتصال مباشر',
              subtitle: AppStrings.storePhone,
              actionText: 'Appeler',
              onTap: () => WhatsAppService.makePhoneCall(),
            ),
            const SizedBox(height: 10),

            _ContactCard(
              icon: FontAwesomeIcons.whatsapp,
              iconColor: AppColors.whatsapp,
              title: 'WhatsApp Boutique / واتساب المحل',
              subtitle: AppStrings.storePhone,
              actionText: 'Discuter',
              onTap: () => WhatsAppService.openWhatsApp(),
            ),
            const SizedBox(height: 10),

            _ContactCard(
              icon: FontAwesomeIcons.instagram,
              iconColor: const Color(0xFFE1306C),
              title: 'Instagram Officiel / الإنستغرام',
              subtitle: AppStrings.instagramHandle,
              actionText: 'Suivre',
              onTap: () => WhatsAppService.openInstagram(),
            ),
            const SizedBox(height: 24),

            // Horaires d'ouverture
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.card,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'أوقات العمل / Horaires',
                    style: TextStyle(color: AppColors.gold, fontWeight: FontWeight.bold, fontSize: 14),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'مفتوح طيلة أيام الأسبوع من الساعة 10:00 صباحاً إلى 21:30 مساءً.',
                    style: TextStyle(color: AppColors.textSecondary, fontSize: 13),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Ouvert 7j/7 de 10h00 à 21h30.',
                    style: TextStyle(color: AppColors.textMuted, fontSize: 12),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 30),
          ],
        ),
      ),
    );
  }
}

class _ContactCard extends StatelessWidget {
  final IconData icon;
  final Color? iconColor;
  final String title;
  final String subtitle;
  final String actionText;
  final VoidCallback onTap;

  const _ContactCard({
    required this.icon,
    this.iconColor,
    required this.title,
    required this.subtitle,
    required this.actionText,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.card,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.cardBorder),
      ),
      child: ListTile(
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: Colors.black26,
            shape: BoxShape.circle,
            border: Border.all(color: (iconColor ?? AppColors.gold).withValues(alpha: 0.4)),
          ),
          child: Icon(icon, color: iconColor ?? AppColors.gold, size: 20),
        ),
        title: Text(
          title,
          style: const TextStyle(color: AppColors.textPrimary, fontWeight: FontWeight.bold, fontSize: 13),
        ),
        subtitle: Text(
          subtitle,
          style: const TextStyle(color: AppColors.textSecondary, fontSize: 12),
        ),
        trailing: TextButton(
          onPressed: onTap,
          child: Text(
            actionText,
            style: const TextStyle(color: AppColors.gold, fontWeight: FontWeight.bold),
          ),
        ),
      ),
    );
  }
}
