CREATE TABLE IF NOT EXISTS stream_services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0,1)),
  provider_status TEXT NOT NULL DEFAULT 'not_configured',
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_stream_services_visible_order
ON stream_services (visible, sort_order, name);

INSERT OR IGNORE INTO stream_services
(id, name, category, description, visible, provider_status, sort_order)
VALUES
('mobile-credit-vodafone', 'شحن رصيد Vodafone', 'mobile_credit', 'شحن رصيد الهاتف بعد تفعيل مزود معتمد.', 1, 'not_configured', 10),
('mobile-credit-orange', 'شحن رصيد Orange', 'mobile_credit', 'شحن رصيد الهاتف بعد تفعيل مزود معتمد.', 1, 'not_configured', 20),
('mobile-credit-etisalat', 'شحن رصيد e&', 'mobile_credit', 'شحن رصيد الهاتف بعد تفعيل مزود معتمد.', 1, 'not_configured', 30),
('mobile-credit-we', 'شحن رصيد WE', 'mobile_credit', 'شحن رصيد الهاتف بعد تفعيل مزود معتمد.', 1, 'not_configured', 40),
('mobile-bundles', 'باقات الإنترنت والمكالمات', 'mobile_bundle', 'شراء وتجديد الباقات بعد تفعيل الربط الرسمي.', 1, 'not_configured', 50),
('topup-cards', 'كروت الشحن', 'topup_card', 'كروت شحن إلكترونية من مورد معتمد.', 1, 'not_configured', 60),
('ewallets', 'المحافظ الإلكترونية', 'ewallet', 'الدفع من المحفظة عبر مزود دفع متعاقد.', 1, 'not_configured', 70),
('bank-cards', 'Visa / Mastercard', 'bank_card', 'الدفع عبر صفحة مستضافة لدى بوابة دفع معتمدة.', 1, 'not_configured', 80),
('bank-transfer', 'التحويل البنكي', 'bank_transfer', 'تأكيد التحويل بعد التحقق من وصول الأموال.', 1, 'not_configured', 90),
('qr-payment', 'الدفع عبر QR', 'qr', 'رمز دفع مرتبط بطلب محدد بعد تفعيل المزود.', 1, 'not_configured', 100),
('advertising', 'الإعلانات والعروض', 'advertising', 'مساحات إعلانية وعروض تجارية قابلة للإدارة.', 1, 'display_only', 110),
('bigo-live-subscription', 'اشتراكات Bigo Live', 'digital_subscription', 'طلب اشتراك أو عضوية ومزايا Bigo Live عبر القنوات الرسمية أو مورد معتمد.', 1, 'not_configured', 120),
('bigo-live-advertising', 'إعلانات Bigo Live', 'digital_advertising', 'طلبات الترويج والإعلانات وفق القنوات الرسمية المتاحة وبعد التحقق من المورد.', 1, 'not_configured', 130);
