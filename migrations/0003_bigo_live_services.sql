-- Stream Wallet: Bigo Live services.
-- These entries are request/catalog items only until an authorized provider is integrated.
INSERT OR IGNORE INTO stream_services
(id, name, category, description, visible, provider_status, sort_order)
VALUES
('bigo-live-subscription', 'اشتراكات Bigo Live', 'digital_subscription', 'طلب اشتراك أو عضوية ومزايا Bigo Live عبر القنوات الرسمية أو مورد معتمد.', 1, 'not_configured', 120),
('bigo-live-advertising', 'إعلانات Bigo Live', 'digital_advertising', 'طلبات الترويج والإعلانات وفق القنوات الرسمية المتاحة وبعد التحقق من المورد.', 1, 'not_configured', 130);
