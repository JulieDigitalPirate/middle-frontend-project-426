INSERT INTO products (
  name,
  description,
  category,
  brand,
  price,
  stock
)
VALUES
  (
    'be quiet! Pure Power 12 M 750W',
    'Модульный блок питания 750 Вт',
    'psu',
    'be quiet!',
    12990,
    12
  ),
  (
    'DeepCool CH560',
    'Корпус для игрового ПК',
    'case',
    'DeepCool',
    9490,
    8
  ),
  (
    'DeepCool AK620',
    'Двухбашенный кулер процессора',
    'cooling',
    'DeepCool',
    5990,
    15
  ),
  (
    'Logitech G502 HERO',
    'Проводная игровая мышь',
    'peripherals',
    'Logitech',
    4990,
    20
  )
ON CONFLICT (name) DO NOTHING;
