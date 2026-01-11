# Полный промт для создания CS2 Demo Analyzer "Fragger"

## Общий обзор проекта

Создать продвинутый веб-сервис для анализа демо-файлов Counter-Strike 2, который будет конкурировать с такими платформами как scope.gg и leetify.com. Главная особенность проекта - глубокая аналитика игровых данных и интерактивный 2D просмотрщик демо-файлов с воспроизведением матча в реальном времени.

## Технологический стек

### Backend

- **Java 23** - основной backend сервис для REST API, бизнес-логики и парсинга демо-файлов
- **Go 1.24** - высокопроизводительные микросервисы для обработки очередей, real-time стриминга данных и агрегации статистики
- **Valkey 8** - кэширование данных, хранение сессий, real-time данные для viewer
- **PostgreSQL 16** - основная реляционная база данных для хранения пользователей, матчей, метаданных
- **ClickHouse** - аналитическая колоночная СУБД для хранения и быстрого запроса детальной игровой статистики
- **RabbitMQ** - message broker для асинхронной обработки загруженных демо-файлов

### Frontend

- **React 18+** с TypeScript
- **shadcn/ui** - компонентная библиотека с предоставленной цветовой схемой
- **Tailwind CSS** - стилизация
- **Recharts/D3.js** - визуализация данных и графиков
- **React Query** - управление состоянием и кэширование запросов
- **Canvas API** - отрисовка 2D карты и элементов viewer

### DevOps & Мониторинг

- **Docker & Docker Compose** - контейнеризация всех сервисов
- **Prometheus** - сбор метрик производительности
- **Grafana** - визуализация метрик и дашборды мониторинга
- **Nginx** - reverse proxy и load balancer
- **MinIO или S3** - хранение загруженных демо-файлов

### Интеграции

- **FACEIT API** - получение данных игроков с платформы FACEIT
- **Steam API** - данные профилей Steam и инвентаря

### Парсинг и ресурсы

- **Clarity** (https://github.com/skadistats/clarity) - Java библиотека для парсинга Source 2 демо-файлов CS2
- **cs-demo-manager** (https://github.com/akiver/cs-demo-manager) - донор идей, алгоритмов анализа, карт, моделей оружия и других ассетов
- **cs-demo-analyzer** (references/cs-demo-analyzer) - Go референс для аналитического сервиса, использует demoinfocs-golang

---

## Архитектура системы

### Общая схема микросервисов

**Слой представления:**

- Web Frontend (React) - пользовательский интерфейс
- Nginx - reverse proxy, балансировка нагрузки

**API Gateway слой:**

- API Gateway (Java) - единая точка входа, аутентификация, авторизация, rate limiting, маршрутизация запросов

**Бизнес-логика слой:**

- Demo Parser Service (Java) - парсинг демо-файлов на основе cs-demo-manager
- Replay Service (Go) - стриминг данных для 2D viewer через WebSocket
- Analytics Service (Go) - вычисление сложной статистики и метрик
- Match Service (Go) - управление матчами, история, сравнения
- User Service (Java) - управление пользователями, профилями, настройками
- Export Service (Go) - экспорт клипов, GIF, видео из демо

**Слой данных:**

- PostgreSQL - основные данные (пользователи, матчи, метаданные)
- ClickHouse - детальная игровая статистика (позиции, события, урон)
- Valkey - кэш, сессии, real-time данные

**Слой интеграций:**

- RabbitMQ - очереди для асинхронной обработки
- MinIO/S3 - файловое хранилище для демо-файлов

---

## Ключевая фича: 2D Map Demo Viewer

### Основная концепция

Интерактивный 2D просмотрщик, который воспроизводит матч как "запись сверху" на карте в реальном времени. Пользователь видит все позиции игроков, их движения, использование utility, убийства и другие события так, как будто смотрит на карту сверху.

### Функциональность Playback Controls

**Базовое управление воспроизведением:**

- Кнопки Play/Pause для запуска и остановки воспроизведения
- Регулятор скорости воспроизведения с пресетами (0.25x, 0.5x, 1x, 2x, 4x, 8x)
- Перемотка вперед/назад по тикам
- Frame-by-frame навигация (покадровая)
- Переход между раундами одним кликом

**Timeline (временная шкала):**

- Визуальная шкала времени матча с разметкой раундов
- Маркеры важных событий (убийства, plant/defuse бомбы, clutch ситуации)
- Возможность кликнуть на любой момент для перехода к нему
- Hover показывает превью событий в этом моменте
- Возможность создавать bookmarks (закладки) для важных моментов

**Система закладок:**

- Сохранение интересных моментов с описанием
- Быстрый переход к сохраненным моментам
- Шаринг закладок по прямым ссылкам с timestamp

### Визуализация карты

**Базовая отрисовка:**

- Официальные overhead изображения карт CS2 (radar images)
- Правильная калибровка игровых координат к экранным координатам
- Поддержка всех актуальных карт (Dust2, Mirage, Inferno, Nuke, Ancient, Anubis, Vertigo)
- Масштабирование и панорамирование карты (zoom, pan)
- Сетка координат (опционально)

**Отображение игроков:**

- Цветные маркеры для каждого игрока (цвета команд: синий для CT, оранжевый для T)
- Индикатор направления взгляда (конус обзора - FOV cone)
- Отображение имени игрока над маркером
- Размер маркера зависит от статуса (жив/мертв)
- Анимация смерти (исчезновение маркера с эффектом)

**Траектории и следы:**

- Trails (следы) движения игроков - линии показывающие путь последних N секунд
- Настраиваемая длина и прозрачность следов
- Возможность включить/выключить следы для отдельных игроков

**Utility визуализация:**

- Траектории полета гранат (дуга от броска до приземления)
- Анимация дымов с реалистичным радиусом и временем действия
- Анимация молотовов/зажигательных с областью поражения
- Взрывы HE гранат с радиусом урона
- Индикация флешек с областью ослепления
- Цветовое кодирование по типу utility

**Bullet tracers и wallbangs:**

- Линии выстрелов от стрелка к цели
- Специальная индикация для wallbang выстрелов
- Анимация попадания пули

**Sound radius:**

- Круги радиуса слышимости шагов
- Радиус слышимости выстрелов
- Опционально, можно включить/выключить

### Информация об игроках

**Real-time данные для каждого игрока:**

- Текущее здоровье (HP) и броня
- Количество денег
- Оружие в руках (с иконкой)
- Полный инвентарь (основное, пистолет, utility)
- Статус (жив, мертв, засвечен флешкой)
- Длительность ослепления от флешки

**Player info panel:**

- При клике или hover на игрока показывается детальная панель
- Статистика за текущий раунд (урон, убийства, utility использованная)
- Убийства и ассисты в матче
- Economy данные (потрачено, сохранено)

### Events Overlay (наложение событий)

**Kill Feed:**

- Real-time лента убийств как в игре
- Иконки оружия, с которого совершено убийство
- Индикация headshot, wallbang, smoke kill и других особых убийств
- Анимация появления/исчезновения

**Score Board:**

- Текущий счет раундов для обеих команд
- Живые игроки в каждой команде
- Общая экономика команд

**Economy Bar:**

- Визуальная индикация экономики обеих команд
- Прогноз на следующий раунд (full buy, eco, force buy)
- Разница в деньгах между командами

**Round Timer:**

- Обратный отсчет времени раунда
- Визуальный индикатор оставшегося времени

**Bomb Timer:**

- Когда бомба заложена - обратный отсчет до взрыва
- Индикация времени для разминирования
- Визуальный прогресс разминирования

**Event Log:**

- Текстовый лог всех событий в хронологическом порядке
- Фильтрация по типу событий
- Возможность кликнуть на событие для перехода к этому моменту

### Analysis Tools (инструменты анализа)

**Measure Tool (измерение расстояний):**

- Клик по двум точкам на карте для измерения расстояния
- Показ расстояния в игровых единицах
- Расчет времени перемещения при разной скорости
- Полезно для анализа тайминга ротаций

**Angle Tool (углы):**

- Измерение углов между точками
- Анализ позиционирования для crossfire setups
- Проверка углов pre-fire

**Sightline Tool (линии обзора):**

- Выбор игрока и проверка что он видит
- Визуализация line of sight с учетом препятствий
- Проверка была ли возможность увидеть противника
- Анализ позиций для держания углов

**Timing Tool (анализ тайминга):**

- Сравнение времени прибытия игроков в определенные точки
- Анализ успевает ли CT на ротацию
- Проверка стандартных таймингов для разных карт

**Drawing Tool (рисование на карте):**

- Возможность рисовать линии, стрелки, круги на карте
- Аннотации для анализа и обучения
- Сохранение нарисованного для скриншотов

### Layer Controls (управление слоями)

Возможность включать/выключать различные элементы визуализации:

- **Игроки**: показать/скрыть всех или конкретную команду
- **Trails**: следы движения
- **Utility**: все гранаты и их эффекты
- **Smokes**: только дымы
- **Molotovs**: только молотовы
- **Kill markers**: маркеры убийств на карте
- **Bomb**: позиция бомбы
- **Sound radius**: радиусы звука
- **Sightlines**: линии обзора
- **Damage indicators**: индикаторы урона
- **Grid**: координатная сетка

### Camera Modes (режимы камеры)

**Free Camera (свободная камера):**

- Полный обзор карты
- Свободное масштабирование и перемещение
- Стандартный режим просмотра

**Follow Player (следование за игроком):**

- Камера автоматически центрируется на выбранном игроке
- Плавное следование за движением
- Опция auto-switch при смерти к другому игроку команды

**First-Person View Simulation:**

- Симуляция вида от первого лица
- Карта показывает только то, что видит игрок
- Конус обзора соответствует FOV игрока

**Split Screen:**

- Разделенный экран для наблюдения за несколькими игроками одновременно
- Полезно для анализа координации и тактики
- До 4 игроков одновременно

**Picture-in-Picture:**

- Основной view + маленькое окно с другим игроком
- Комбинация overview и detailed view

### Export & Sharing (экспорт и шаринг)

**GIF Creation:**

- Выбор временного отрезка для создания GIF
- Настройка качества и размера
- Быстрое создание для шаринга в соцсетях

**Video Export:**

- Экспорт выбранного момента в формате WebM или MP4
- Настройки качества, разрешения, FPS
- Опция добавления overlays (scoreboard, kill feed)

**Screenshot:**

- Скриншот текущего состояния viewer
- Высокое разрешение для детального анализа
- Включение/исключение UI элементов

**Shareable Links:**

- Генерация прямых ссылок с timestamp
- Ссылка открывает viewer точно в этот момент матча
- Включение параметров (какие слои показывать, за кем следовать)

**Clip Creation для Highlights:**

- Создание коротких клипов важных моментов
- Автоматическое определение highlights (ace, clutch, multi-kill)
- Коллекция клипов для каждого матча
- Экспорт всех highlights одним архивом

---

## Heatmaps (тепловые карты)

### Типы heatmaps

**Kill Heatmap (карта убийств):**

- Показывает где игрок чаще всего совершает убийства
- Цветовая градация от холодных (редко) к горячим (часто) зонам
- Отдельно для T и CT сторон
- Отдельно для разных оружий (AWP heatmap, Rifle heatmap)

**Death Heatmap (карта смертей):**

- Где игрок чаще всего умирает
- Анализ слабых позиций
- Помогает понять опасные зоны

**Utility Heatmap:**

- Где игрок бросает smoke, flash, molotov, HE
- Анализ эффективности использования utility
- Популярные точки для utility

**Position Heatmap (карта позиций):**

- Где игрок проводит больше всего времени
- Анализ стиля игры (агрессивный vs пассивный)
- Определение любимых позиций

**Engagement Heatmap (зоны контакта):**

- Где происходят столкновения с врагами
- Горячие точки контакта на карте
- Полезно для понимания flow матча

### Визуализация heatmaps

**Overlay на карте:**

- Полупрозрачный слой поверх карты
- Цветовая шкала (синий -> зеленый -> желтый -> красный)
- Интенсивность зависит от плотности данных
- Smooth градиент между зонами

**Настройки отображения:**

- Регулировка прозрачности overlay
- Выбор цветовой схемы
- Настройка радиуса размытия
- Фильтрация по временным периодам (весь матч, конкретные раунды)

**Комбинированные heatmaps:**

- Наложение нескольких heatmap друг на друга
- Сравнение kill vs death zones
- Корреляция между utility usage и kills

---

## Детальная статистика игрока

### Базовые метрики

**Стандартная статистика:**

- K/D Ratio - отношение убийств к смертям
- K/D/A Ratio - с учетом ассистов
- ADR (Average Damage per Round) - средний урон за раунд
- HS% (Headshot Percentage) - процент headshot убийств
- KAST% - процент раундов где игрок сделал Kill, Assist, Survived или Traded
- Survival Rate - процент раундов где игрок выжил
- Entry Frag Rate - процент раундов где игрок первым убил врага
- Multi-kills - количество раундов с 2k, 3k, 4k, 5k (ace)
- Clutch Success Rate - процент выигранных clutch ситуаций (1v1, 1v2, 1v3, 1v4, 1v5)

### Продвинутые метрики Impact Rating

**HLTV 3.0 Rating:**

- Комплексная оценка игрока по формуле HLTV
- Учитывает kills, deaths, ADR, KAST, Impact
- Бенчмарк индустрии для оценки игроков

**Impact Rating (собственная метрика):**

- Оценка влияния игрока на исход раундов
- Учитывает важность каждого убийства
- Opening kills имеют больший вес
- Clutch kills имеют максимальный вес
- Kills в важных раундах (eco, anti-eco, deciding rounds)

**Opening Kill Impact:**

- Насколько первые убийства игрока влияют на исход
- Win rate раундов после opening kill
- Success rate как entry fragger

**Clutch Impact:**

- Ценность clutch ситуаций для команды
- Не просто win rate, но impact на momentum матча
- Clutch в решающих раундах ценится выше

**Trade Kill Efficiency:**

- Как часто игрок успешно трейдит тиммейта
- Как часто игрока успешно трейдят
- Trade death rate - как быстро игрока мстят после убийства

### Positioning & Movement (позиционирование и движение)

**Average Distance from Teammates:**

- Средняя дистанция до ближайшего тиммейта
- Показатель командной игры vs solo play
- Отдельно для T и CT

**Map Control Percentage:**

- Процент контроля различных зон карты
- Contribution к захвату/удержанию территории
- Heatmap присутствия на карте

**Rotation Speed:**

- Средняя скорость ротаций между сайтами
- Сравнение с оптимальными таймингами
- Успевает ли игрок на important rotations

**Position Diversity:**

- Разнообразие позиций которые занимает игрок
- Предсказуемость positioning
- Адаптивность к ситуации

**Crosshair Placement Score:**

- Анализ высоты прицела игрока
- Как часто прицел на уровне головы
- Готовность к контакту

**Peeking Angle Quality:**

- Качество углов под которыми игрок выглядывает
- Wide peek vs tight peek анализ
- Эффективность в различных ситуациях

### Utility Usage (использование гранат)

**Flash Assists per Round:**

- Среднее количество flash assists за раунд
- Помощь команде через ослепление

**Flash Enemies per Flash:**

- Эффективность каждой флешки
- Сколько врагов в среднем засвечивается

**Self-Flash Rate:**

- Процент флешек которые засветили самого игрока или тиммейтов
- Показатель качества использования

**Smoke Effectiveness:**

- Качество дымов (закрывают ли нужные углы)
- Timing дымов (не слишком рано/поздно)
- Координация с командой

**HE Grenade Damage per Round:**

- Средний урон от HE за раунд
- Эффективность использования

**Molotov/Incendiary Damage:**

- Урон от огня за матч
- Zoning эффективность (вытеснение врагов)

**Utility Timing Score:**

- Своевременность использования utility
- Не выкидывает ли utility впустую
- Сохраняет ли для нужного момента

**Utility Waste Rate:**

- Процент неиспользованной utility при смерти
- Экономическая эффективность

### Economy Management (управление экономикой)

**Eco Round Performance:**

- Статистика в раундах с плохой экономикой
- Kill/Death в eco раундах
- Ability сделать upset

**Force Buy Success Rate:**

- Процент выигранных force buy раундов
- ROI (return on investment) в force ситуациях

**Money Efficiency:**

- Урон на потраченный доллар
- Убийства на потраченный доллар
- Оптимальность покупок

**Weapon Pick Priority:**

- Выбор оружия в различных economic ситуациях
- Предпочтения (AK vs M4, AWP frequency)
- Адаптация к economic state

**Save Rate:**

- Процент раундов где игрок правильно сохранился
- Не умирает с дорогим оружием в lost rounds
- Economic discipline

**Equipment Drop Score:**

- Как часто игрок дропает оружие тиммейтам
- Помощь команде через sharing
- Team player indicator

### Aim & Mechanics (прицеливание и механика)

**Time to Damage (TTD):**

- Скорость нанесения первого урона после контакта
- Reaction time показатель
- Faster = better

**Pre-fire Success Rate:**

- Процент успешных pre-fire
- Знание карты и common positions
- Game sense показатель

**Reaction Time:**

- Средняя reaction time на убийство
- Измеряется от момента видимости врага до выстрела
- Чистый aim skill показатель

**Accuracy Percentage:**

- Процент попаданий от общих выстрелов
- Отдельно для каждого оружия
- First bullet accuracy vs spray accuracy

**First Bullet Accuracy:**

- Точность первой пули
- Критически важно для entry duels
- Tap shooting effectiveness

**Spray Control Score:**

- Контроль отдачи при длинных очередях
- Pattern следование за spray pattern
- Burst vs spray эффективность

**Movement Accuracy:**

- Точность стрельбы в движении
- Counter-strafing execution
- Movement skill показатель

**Scope Time (для AWP/Scout):**

- Время проведенное в прицеле
- Aggressive AWP vs passive AWP style
- Quick scope vs hold angle ratio

### Tactical Awareness (тактическое понимание)

**Trade Success Rate:**

- Процент успешных трейдов когда тиммейт умирает
- Team play и positioning показатель
- Coordination с командой

**Bait Rating:**

- Насколько игрок использует тиммейтов как "приманку"
- Negative если слишком высокий (плохой team player)
- Balance между агрессией и support

**Support Score:**

- Комплексная оценка поддержки команды
- Flash assists, drops, trades, refrag
- Unselfish play показатель

**Info Gathering:**

- Находит врагов без убийства
- Spotting и communication value
- Intel contribution для команды

**Rotation Timing:**

- Правильность решений о ротации
- Не ротирует на фейки
- Успевает на real pushes

**Fake Detection Rate:**

- Способность распознавать обманки противника
- Не уходит с позиции при fake
- Game reading ability

---

## Контекстная статистика

### По сторонам (T/CT)

**Все метрики раздельно:**

- T-side statistics (все выше перечисленные метрики когда играл за террористов)
- CT-side statistics (когда играл за контр-террористов)
- Side preference - на какой стороне играет лучше
- Win rate по сторонам
- Любимые позиции на каждой стороне

**T-side специфичные метрики:**

- Entry success rate
- Bomb plant participation
- Post-plant success
- Site execution preference (A vs B)

**CT-side специфичные метрики:**

- Retake success rate
- Anchor effectiveness (удержание сайта)
- Rotation efficiency
- Save rate в lost rounds

### По картам

**Per-map детальная статистика:**

- Все основные метрики для каждой карты отдельно
- Map-specific rating
- Любимые и слабые карты
- Win rate на каждой карте

**Map Heatmaps:**

- Kill positions для каждой карты
- Death positions
- Common paths и routes
- Utility spots на каждой карте

**Map Knowledge Score:**

- Знание utility lineups
- Knowledge common angles
- Timing understanding
- Eco специфичных для карты

### По типам раундов

**Pistol Round Performance:**

- Win rate в pistol раундах
- Stats отдельно для T и CT pistol
- Impact на momentum матча

**Anti-Eco Performance:**

- Статистика против eco противников
- Не отдает ли оружие в anti-eco
- Discipline в easy раундах

**Full Buy Performance:**

- Статистика в full buy vs full buy
- True skill показатель
- Even round effectiveness

**Overtime Performance:**

- Статистика в овертайме
- Clutch factor в pressure situations
- Mental strength показатель

**Comeback Ability:**

- Статистика когда команда проигрывает
- Performance при отставании в счете
- Ability step up когда нужно

### По оружию

**Детальная статистика для каждого оружия:**

- Kills, Deaths, K/D для каждого оружия
- Accuracy, Headshot percentage
- Damage per hit
- Preferred weapons ranking

**Rifle статистика:**

- AK-47 vs M4A4 vs M4A1-S эффективность
- Rifle duels win rate
- Spray control для rifles

**AWP статистика (если AWPer):**

- AWP kills per round
- AWP opening kills
- AWP economy efficiency
- AWP vs AWP duels

**Pistol статистика:**

- USP vs Glock vs Deagle эффективность
- Pistol round preference
- Eco pistol performance

**SMG и shotgun:**

- Force buy оружие preference
- Anti-eco weapons effectiveness

---

## Team Play метрики

**Team Damage:**

- Урон по союзникам за матч
- Team kill accidents
- Discipline показатель

**Trade Kill Participation:**

- Как часто участвует в trades
- Refrag rate когда тиммейт умирает
- Gets refragged rate когда сам умирает

**Flash Assist Rating:**

- Комплексная оценка flash support
- Coordination с entry fraggers
- Set up quality для тиммейтов

**Entry Support Rate:**

- Как часто поддерживает entry fragger
- Follow-up kills после entry
- Trade effectiveness для entry player

**Bomb Plant/Defuse Participation:**

- Участие в plant/defuse бомбы
- Covering teammates при plant
- Defuse под pressure

**Teammate Proximity Score:**

- Игра в связке с тиммейтами
- Не слишком далеко, не слишком близко
- Optimal positioning для crossfire

---

## Mental Game & Consistency (психология и стабильность)

**Consistency Score:**

- Стабильность показателей от матча к матчу
- Standard deviation от среднего rating
- Reliable player показатель

**Tilt Indicator:**

- Падение performance после серии смертей
- Ability восстановиться после bad rounds
- Mental resilience

**Comeback Performance:**

- Статистика когда команда проигрывает
- Ability поднять level of play при отставании
- Clutch factor в difficult situations

**Pressure Performance:**

- Статистика в важных раундах
- Match point situations
- Tournament important matches (если применимо)

**Streak Analysis:**

- Win streaks и loss streaks
- Performance в winning vs losing streaks
- Momentum influence

---

## Уникальные продвинутые метрики

### FRAGGER Score™ (собственная оценка)

**Комплексная proprietary метрика учитывающая:**

**Impact (40% веса):**

- Влияние на исход раундов
- Opening kills value
- Clutch situations
- Important round performance
- Momentum shift contribution

**Mechanics (25% веса):**

- Aim quality (accuracy, HS%, TTD)
- Movement (counter-strafe, peeking)
- Utility usage effectiveness
- Weapon proficiency

**Tactics (20% веса):**

- Positioning quality
- Timing decisions
- Trade participation
- Game sense и reads
- Rotation correctness

**Consistency (15% веса):**

- Стабильность показателей
- Performance в разных ситуациях
- Adaptability
- Reliable execution

**Выдает финальный score 0-100** где:

- 90-100: Professional level
- 80-90: Advanced/Semi-pro
- 70-80: High skilled
- 60-70: Above average
- 50-60: Average
- Ниже 50: Below average

**Визуализация:**

- Radar chart показывающий 4 компонента
- Progression tracking по времени
- Comparison с другими игроками

### Role Detection AI (определение роли)

**Автоматическое определение роли игрока на основе паттернов поведения:**

**Entry Fragger:**

- Высокий opening duel rate
- Первым входит на сайты
- Агрессивное positioning
- High risk, high reward style

**AWPer:**

- High AWP usage time
- Passive angle holding
- High impact per kill
- Sniper preference

**Support:**

- High flash assist rate
- Utility usage frequency
- Low opening duel rate
- Team-first positioning
- Много trades и refrag

**Lurker:**

- Часто отделяется от команды
- Flanking routes preference
- Late round impact
- Solo kills в неожиданных местах

**IGL (In-Game Leader):**

- Низкий personal stats иногда
- High tactical success rate
- Team coordination показатели
- Strategic positioning

**Anchor (CT specific):**

- Держит один сайт постоянно
- High defense success rate
- Retake participation
- Late rotation preference

**Для каждой роли выдается:**

- Role probability (насколько уверены что это его роль)
- Effectiveness in role (как хорошо исполняет роль)
- Role-specific recommendations
- Comparison с топ игроками в этой роли

### Skill Ceiling Analysis

**Анализ потенциала роста:**

**Current Level Assessment:**

- Текущий уровень навыков по категориям
- Strengths (что уже хорошо)
- Weaknesses (что нужно улучшить)

**Potential Ceiling:**

- Максимальный потенциал на основе mechanics
- Области с наибольшим potential for growth
- Comparing текущий vs theoretical maximum

**Improvement Roadmap:**

- Prioritized список областей для улучшения
- Quick wins (легко улучшить)
- Long-term goals (требуют времени)
- Practice recommendations

**Comparison с топ игроками:**

- Gap analysis с pro players в той же роли
- Какие метрики нужно поднять для next level
- Realistic goal setting

### Match Context Analysis

**Important Round Detection:**

- Автоматическое определение важных раундов
- Eco rounds, anti-eco rounds
- Crucial rounds (when score is close)
- Momentum shift rounds
- Must-win situations

**Momentum Shifts:**

- Определение переломных моментов матча
- Когда momentum сменился
- Кто ответственен за shift
- Impact analysis каждого shift

**MVP Prediction:**

- Кто должен был получить MVP на основе impact
- Не просто best K/D, но overall contribution
- Comparison с actual MVP если есть

**Round Win Probability:**

- Real-time оценка вероятности выигрыша раунда
- На основе economy, positions, alive players
- How individual actions изменяют probability

---

## Структура проекта подробно

### Backend Services детализация

**API Gateway (Java 23):**

- Единая точка входа для всех запросов
- JWT аутентификация и авторизация
- Rate limiting на пользователя и IP
- Request validation
- Routing к соответствующим микросервисам
- CORS handling
- API versioning support
- Logging всех запросов

**Demo Parser Service (Java 23):**

- Основан на cs-demo-manager
- Принимает загруженные демо-файлы из очереди RabbitMQ
- Парсит демо используя адаптер к cs-demo-manager
- Извлекает каждый тик игры с позициями всех игроков
- Извлекает все события (kills, deaths, plant, defuse, utility throws)
- Рассчитывает траектории гранат
- Генерирует данные для heatmaps
- Сохраняет parsed data в PostgreSQL и ClickHouse
- Отправляет уведомления о завершении парсинга
- Поддержка incremental парсинга больших файлов
- Checkpointing для возможности resume при падении

**Replay Service (Go 1.25):**

- WebSocket сервер для real-time streaming данных 2D viewer
- Получает запросы на воспроизведение конкретного матча
- Читает tick data из Valkey cache или ClickHouse
- Стримит данные клиенту с заданной скоростью
- Поддержка pause, play, seek operations
- Интерполяция между тиками для smooth animation
- Управление множественными concurrent viewers
- Оптимизация bandwidth через delta compression
- Session management для каждого viewer

**Analytics Service (Go 1.25):**

- Вычисление всех сложных метрик и статистики
- Обработка данных из ClickHouse
- Агрегация статистики по игрокам, матчам, картам
- Генерация heatmap данных
- ML модели для role detection
- Pattern recognition для tactical analysis
- Кэширование часто запрашиваемой статистики в Valkey
- Batch processing для heavy calculations
- Priority queue для VIP users

**Match Service (Go 1.25):**

- CRUD операции для матчей
- Match history для пользователей
- Leaderboards (global, regional, per-map)
- Player comparisons
- Match filtering и search
- Tournament organization (future)
- Team management (future)

**User Service (Java 23):**

- Управление пользователями
- Registration, login, profile management
- Steam OAuth integration
- FACEIT account linking
- User preferences и settings
- Subscription management (free, premium, pro)
- Notification preferences

**Export Service (Go 1.25):**

- Создание GIF из выбранных моментов
- Video encoding используя FFmpeg
- Clip creation для highlights
- Screenshot generation
- Watermarking для free users
- Queue management для export jobs
- Storage management экспортированных файлов

### Frontend структура детализация

**Demo Viewer Components:**

**DemoViewer.tsx (главный компонент):**

- Orchestrates все sub-components
- Manages playback state
- WebSocket connection к Replay Service
- Data fetching и caching
- Layout management для viewer

**MapCanvas.tsx:**

- Canvas element для отрисовки карты
- Rendering loop для animations
- Layer management (players, utility, effects)
- Zoom и pan functionality
- Coordinate transformation
- Click и hover event handling

**PlayerMarker.tsx:**

- Отрисовка маркера игрока
- FOV cone rendering
- Health/armor indicators
- Name label
- Team color coding
- Animation при movement
- Death animation

**UtilityMarker.tsx:**

- Rendering различных типов utility
- Smoke clouds с правильным радиусом
- Molotov fire areas
- HE explosion effects
- Flash indicators
- Траектории в полете

**Timeline.tsx:**

- Временная шкала с tick markers
- Event markers (kills, plant, defuse)
- Round boundaries
- Seek functionality
- Bookmark indicators
- Hover preview

**PlaybackControls.tsx:**

- Play/Pause button
- Speed selector
- Skip to round buttons
- Frame-by-frame controls
- Current time display
- Total time display

**LayerControls.tsx:**

- Checkboxes для показа/скрытия слоев
- Team filters
- Player filters
- Effect toggles
- Organized по категориям

**Heatmap Components:**

**HeatmapOverlay.tsx:**

- Canvas overlay для heatmap
- Color scale rendering
- Opacity control
- Blend modes для overlay
- Performance optimization для больших datasets

**KillHeatmap, DeathHeatmap, etc:**

- Специфичная логика для каждого типа
- Data aggregation
- Color mapping
- Filtering options

### Hooks для viewer

**useWebSocket.ts:**

- WebSocket connection management
- Auto-reconnect при disconnect
- Message parsing
- Error handling
- Connection status

**useDemoPlayback.ts:**

- Playback state management (playing, paused, speed)
- Current tick tracking
- Seek operations
- Speed control
- Round navigation
- Bookmark management

**useTickData.ts:**

- Fetching tick data from WebSocket
- Data buffering для smooth playback
- Prefetching следующих тиков
- Memory management

**usePlayerTracking.ts:**

- Following specific player
- Camera centering
- Smooth transitions
- Auto-switch при death

**useMapCoordinates.ts:**

- Конвертация game coordinates to screen coordinates
- Учет масштабирования и смещения
- Калибровка для каждой карты
- Inverse transformation для click events

**useInterpolation.ts:**

- Smooth interpolation между тиками
- Bezier curves для natural movement
- Velocity-based interpolation
- Easing functions

---

## База данных схема

### PostgreSQL (основная БД)

**Таблица: users**

- user_id (PK)
- steam_id (unique)
- username
- email
- faceit_account (nullable)
- subscription_tier (free/premium/pro)
- created_at
- last_login

**Таблица: demos**

- demo_id (PK)
- user_id (FK)
- file_path (S3/MinIO)
- file_size
- upload_date
- parsing_status (pending/processing/completed/failed)
- map_name
- match_date
- parsed_at

**Таблица: matches**

- match_id (PK)
- demo_id (FK)
- map_name
- match_date
- score_team1
- score_team2
- total_rounds
- duration_seconds
- game_mode

**Таблица: player_match_stats**

- stat_id (PK)
- match_id (FK)
- steam_id
- team
- kills
- deaths
- assists
- adr
- headshot_percentage
- kast_percentage
- rating (базовый)

**Таблица: bookmarks**

- bookmark_id (PK)
- match_id (FK)
- user_id (FK)
- tick_number
- description
- created_at

### ClickHouse (аналитическая БД)

**Таблица: tick_data**

- match_id
- tick_number
- timestamp
- round_number
- steam_id
- team
- position_x, position_y, position_z
- view_angle_pitch, view_angle_yaw
- velocity_x, velocity_y, velocity_z
- health
- armor
- money
- current_weapon
- is_alive
- is_flashed

Партиционирование по match_id для быстрого доступа

**Таблица: kill_events**

- match_id
- tick_number
- round_number
- killer_steam_id
- victim_steam_id
- weapon
- headshot (boolean)
- wallbang (boolean)
- killer_pos_x, killer_pos_y, killer_pos_z
- victim_pos_x, victim_pos_y, victim_pos_z
- distance

**Таблица: utility_events**

- match_id
- tick_number
- round_number
- thrower_steam_id
- utility_type (smoke/flash/he/molotov)
- throw_pos_x, throw_pos_y, throw_pos_z
- land_pos_x, land_pos_y, land_pos_z
- trajectory (array of positions)
- start_tick
- end_tick

**Таблица: damage_events**

- match_id
- tick_number
- round_number
- attacker_steam_id
- victim_steam_id
- damage_amount
- damage_armor
- weapon
- hitgroup (head/chest/stomach/leg)

**Таблица: economy_events**

- match_id
- round_number
- steam_id
- money_start
- money_spent
- money_end
- equipment_value
- kills_this_round
- buy_type (full/force/eco/pistol)

**Таблица: round_data**

- match_id
- round_number
- winning_team
- reason (elimination/bomb_defused/bomb_exploded/time)
- duration_seconds
- team1_money_total
- team2_money_total
- team1_equipment_value
- team2_equipment_value

### Valkey (кэш)

**Ключи:**

```
session:{session_id} - пользовательские сессии
match:ticks:{match_id}:{tick_range} - закэшированные тики для быстрого доступа
player:stats:{steam_id}:recent - недавняя статистика игрока
leaderboard:global:{timeframe} - sorted set для leaderboards
replay:session:{session_id} - состояние активной replay сессии
rate_limit:{user_id}:{endpoint} - rate limiting counters
```

**TTL стратегия:**

- Session data: 24 часа
- Tick data: 1 час (часто запрашиваемые матчи), 5 минут (редкие)
- Player stats: 10 минут
- Leaderboards: 5 минут
- Replay sessions: пока активны + 30 минут после disconnect

---

## API Endpoints детализация

### Authentication & Users

```
POST   /api/v1/auth/register          - регистрация нового пользователя
POST   /api/v1/auth/login             - логин (email + password)
POST   /api/v1/auth/steam             - Steam OAuth login
POST   /api/v1/auth/refresh           - обновление JWT токена
POST   /api/v1/auth/logout            - логаут
GET    /api/v1/users/:userId          - получить профиль пользователя
PUT    /api/v1/users/:userId          - обновить профиль
POST   /api/v1/users/:userId/link-faceit  - привязать FACEIT аккаунт
GET    /api/v1/users/:userId/settings - получить настройки
PUT    /api/v1/users/:userId/settings - обновить настройки
```

### Demo Management

```
POST   /api/v1/demos/upload           - загрузить демо-файл (multipart/form-data)
GET    /api/v1/demos/:demoId          - получить информацию о демо
GET    /api/v1/demos/:demoId/status   - статус парсинга (pending/processing/completed/failed)
DELETE /api/v1/demos/:demoId          - удалить демо
GET    /api/v1/demos                  - список демо пользователя (paginated)
POST   /api/v1/demos/:demoId/reparse  - перепарсить демо (если был error)
```

### Match Data

```
GET    /api/v1/matches/:matchId                    - основные данные матча
GET    /api/v1/matches/:matchId/scoreboard         - scoreboard матча
GET    /api/v1/matches/:matchId/rounds             - список всех раундов
GET    /api/v1/matches/:matchId/rounds/:roundNum   - детали конкретного раунда
GET    /api/v1/matches/:matchId/players            - список игроков матча
GET    /api/v1/matches/:matchId/timeline           - timeline событий
GET    /api/v1/matches/:matchId/economy            - экономика по раундам
GET    /api/v1/matches                             - список матчей (filters: map, date, player)
```

### Player Statistics

```
GET    /api/v1/players/:steamId                    - основная инфа игрока
GET    /api/v1/players/:steamId/stats              - общая статистика
GET    /api/v1/players/:steamId/stats/detailed     - детальная статистика (все метрики)
GET    /api/v1/players/:steamId/stats/recent       - статистика за последние N матчей
GET    /api/v1/players/:steamId/matches            - история матчей
GET    /api/v1/players/:steamId/stats/weapon/:weapon  - статистика по оружию
GET    /api/v1/players/:steamId/stats/map/:map     - статистика по карте
GET    /api/v1/players/:steamId/stats/trends       - тренды performance
GET    /api/v1/players/:steamId/fragger-score      - FRAGGER Score и breakdown
GET    /api/v1/players/:steamId/role               - определенная роль и effectiveness
```

### Heatmaps

```
GET    /api/v1/matches/:matchId/heatmap/kills/:steamId      - kill heatmap
GET    /api/v1/matches/:matchId/heatmap/deaths/:steamId     - death heatmap
GET    /api/v1/matches/:matchId/heatmap/positions/:steamId  - position heatmap
GET    /api/v1/matches/:matchId/heatmap/utility/:steamId    - utility heatmap
GET    /api/v1/players/:steamId/heatmap/:map/:type          - heatmap по карте
```

### Demo Viewer / Replay

```
WS     /api/v1/replay/:matchId/stream              - WebSocket для real-time данных
GET    /api/v1/replay/:matchId/ticks/:tickRange    - получить batch тиков
GET    /api/v1/replay/:matchId/events              - все события матча
POST   /api/v1/replay/:matchId/bookmarks           - создать bookmark
GET    /api/v1/replay/:matchId/bookmarks           - список bookmarks
DELETE /api/v1/replay/bookmarks/:bookmarkId        - удалить bookmark
```

### Leaderboards

```
GET    /api/v1/leaderboards/global                 - глобальный leaderboard
GET    /api/v1/leaderboards/map/:map               - leaderboard по карте
GET    /api/v1/leaderboards/region/:region         - regional leaderboard
GET    /api/v1/leaderboards/friends                - leaderboard среди друзей
```

Query params для leaderboards:

- metric (rating/adr/kd/fragger-score)
- timeframe (week/month/all-time)
- rank (all/faceit-level-10/global-elite)

### Comparisons

```
POST   /api/v1/compare/players                     - сравнение игроков
       Body: { steamIds: ["id1", "id2", ...], metrics: [...], timeframe: "month" }

POST   /api/v1/compare/matches                     - сравнение матчей
       Body: { matchIds: ["id1", "id2"], players: [...] }

GET    /api/v1/compare/player-vs-average/:steamId  - игрок vs средний в его rank
```

### Export

```
POST   /api/v1/export/gif                          - создать GIF
       Body: { matchId, startTick, endTick, settings: {...} }

POST   /api/v1/export/video                        - создать видео
       Body: { matchId, startTick, endTick, quality, format }

POST   /api/v1/export/clip                         - создать highlight clip
       Body: { matchId, tickRanges: [...], title }

GET    /api/v1/export/jobs/:jobId                  - статус export job
GET    /api/v1/export/download/:fileId             - скачать экспортированный файл
```

### FACEIT Integration

```
GET    /api/v1/faceit/player/:nickname             - данные игрока с FACEIT
POST   /api/v1/faceit/sync/:steamId                - синхронизировать данные с FACEIT
GET    /api/v1/faceit/matches/:steamId             - матчи с FACEIT
```

---

## WebSocket Protocol для Demo Viewer

### Client -> Server Messages

**Подключение к матчу:**

```json
{
  "action": "subscribe",
  "matchId": "match_123",
  "options": {
    "layers": ["players", "utility", "trails"],
    "followPlayer": "steamid_xyz",
    "quality": "high"
  }
}
```

**Управление воспроизведением:**

```json
{
  "action": "play",
  "speed": 1.0
}
```

```json
{
  "action": "pause"
}
```

```json
{
  "action": "seek",
  "tick": 25000
}
```

```json
{
  "action": "speed",
  "value": 2.0
}
```

```json
{
  "action": "round",
  "roundNumber": 5
}
```

**Изменение настроек:**

```json
{
  "action": "update_layers",
  "layers": ["players", "smokes"]
}
```

```json
{
  "action": "follow_player",
  "steamId": "steamid_xyz"
}
```

### Server -> Client Messages

**Tick data (посылается каждый tick или при seek):**

```json
{
  "type": "tick",
  "tick": 25000,
  "time": 125.5,
  "round": 5,
  "players": [
    {
      "steamId": "steamid_1",
      "team": "CT",
      "name": "PlayerName",
      "position": { "x": 100.5, "y": 200.3, "z": 50.0 },
      "viewAngle": { "pitch": 0, "yaw": 90 },
      "velocity": { "x": 0, "y": 0, "z": 0 },
      "health": 100,
      "armor": 100,
      "money": 4000,
      "currentWeapon": "weapon_ak47",
      "inventory": ["weapon_ak47", "weapon_glock", "weapon_knife"],
      "isAlive": true,
      "isFlashed": false,
      "flashDuration": 0
    }
    // ... остальные игроки
  ],
  "smokes": [
    {
      "id": "smoke_1",
      "position": { "x": 150, "y": 250, "z": 60 },
      "radius": 150,
      "remainingTime": 12.5
    }
  ],
  "molotovs": [
    {
      "id": "molotov_1",
      "area": [
        { "x": 100, "y": 200 },
        { "x": 110, "y": 210 }
      ],
      "remainingTime": 5.0
    }
  ],
  "bomb": {
    "position": { "x": 300, "y": 400, "z": 55 },
    "carrier": "steamid_2",
    "planted": false,
    "defusing": false,
    "timeRemaining": null
  }
}
```

**Event notification:**

```json
{
  "type": "event",
  "tick": 25000,
  "eventType": "kill",
  "data": {
    "killer": "steamid_1",
    "victim": "steamid_2",
    "weapon": "weapon_ak47",
    "headshot": true,
    "killerPos": { "x": 100, "y": 200, "z": 50 },
    "victimPos": { "x": 150, "y": 250, "z": 50 }
  }
}
```

```json
{
  "type": "event",
  "tick": 25100,
  "eventType": "bomb_planted",
  "data": {
    "planter": "steamid_3",
    "site": "A",
    "position": { "x": 300, "y": 400, "z": 55 }
  }
}
```

**Buffering status:**

```json
{
  "type": "buffer_status",
  "buffered": 500,
  "total": 50000
}
```

**Error:**

```json
{
  "type": "error",
  "message": "Failed to load tick data",
  "code": "TICK_LOAD_ERROR"
}
```

---

## Парсинг демо-файлов (детализация процесса)

### Интеграция с cs-demo-manager

**Адаптационный слой:**

- Создать Java adapter который использует cs-demo-manager как библиотеку
- Обернуть их парсер в свой интерфейс
- Добавить дополнительные extractors которых нет в базовом парсере

**Что извлекать из cs-demo-manager:**

- Базовые события (kills, deaths, assists, plants, defuses)
- Позиции игроков на каждом тике
- Weapon fires
- Grenade throws
- Damage events
- Economy data
- Round winners и reasons

**Дополнительная обработка:**

- Расчет траекторий гранат (интерполяция между тиками)
- Определение активных зон дымов и молотовов
- Расчет line of sight для каждого игрока
- Определение важных раундов (eco, anti-eco, clutch)
- Генерация heatmap данных
- Расчет продвинутых метрик (KAST, Impact, etc)

### Процесс парсинга

**1. Upload:**

- Пользователь загружает .dem файл через frontend
- Файл сохраняется в MinIO/S3
- Создается запись в PostgreSQL (status: pending)
- Задача добавляется в RabbitMQ очередь

**2. Parsing:**

- Demo Parser Service берет задачу из очереди
- Обновляет status на processing
- Скачивает файл из MinIO
- Запускает cs-demo-manager парсер
- Обрабатывает каждый тик последовательно
- Сохраняет checkpoints каждые 1000 тиков (для возможности resume)

**3. Extraction:**

- Извлекает все события и сохраняет в ClickHouse
- Группирует данные по раундам
- Рассчитывает базовую статистику
- Генерирует timeline данные

**4. Post-processing:**

- Analytics Service получает уведомление о новом матче
- Запускает вычисление продвинутых метрик
- Генерирует heatmap данные
- Обновляет leaderboards
- Кэширует часто используемые данные в Valkey

**5. Completion:**

- Обновляет status на completed
- Отправляет уведомление пользователю
- Очищает temporary файлы

### Оптимизация парсинга

**Parallel processing:**

- Разные части матча могут обрабатываться параллельно
- Round-based splitting для больших демо
- Multiple parser instances для разных матчей

**Incremental parsing:**

- Сохранение промежуточных результатов
- Возможность resume при падении
- Progress tracking для UI

**Caching:**

- Кэширование parsed метаданных
- Переиспользование данных при reparse
- Map data caching

---

## Координатная система карт

### Калибровка карт

**Для каждой карты нужно:**

- Официальный radar image (overhead view)
- Минимальные и максимальные game coordinates (x, y)
- Scale factor (game units to pixels)
- Rotation angle (если radar повернут)
- Origin point (0,0) на карте

**Файл калибровки (JSON):**

```json
{
  "de_dust2": {
    "radarImage": "/maps/de_dust2_radar.png",
    "bounds": {
      "minX": -2476,
      "maxX": 3239,
      "minY": -2400,
      "maxY": 2400
    },
    "imageSize": {
      "width": 1024,
      "height": 1024
    },
    "scale": 5.5,
    "rotation": 0,
    "origin": { "x": 512, "y": 512 }
  }
  // ... для всех карт
}
```

**Конвертация координат:**

- Game X,Y,Z -> Screen X,Y
- Учет масштабирования viewport
- Учет pan/zoom пользователя
- Обратная конвертация для click events

### Multi-level карты (Nuke, Vertigo)

**Два отдельных radar images:**

- Upper level
- Lower level

**Auto-switch logic:**

- По Z-coordinate определяем на каком уровне игрок
- Автоматически показываем правильный уровень
- Или split-screen view для обоих уровней

---

## Heatmap Generation Algorithm

### Процесс генерации

**1. Data collection:**

- Собираем все точки интереса (kills, deaths, positions)
- Группируем по типу события
- Фильтруем по критериям (timeframe, side, weapon)

**2. Grid creation:**

- Делим карту на grid (например 100x100 cells)
- Для каждой cell считаем количество событий

**3. Density calculation:**

- Для каждой точки события добавляем weight в окружающие cells
- Используем Gaussian blur или kernel density estimation
- Radius влияния зависит от типа события

**4. Normalization:**

- Нормализуем значения 0-1
- Применяем color mapping

**5. Rendering:**

- Canvas overlay с gradient colors
- Blend mode для прозрачности
- Smooth transitions между зонами

### Color scales

**Kill heatmap:**

- Blue (cold) -> Yellow -> Red (hot)
- Чем краснее, тем больше kills

**Death heatmap:**

- Green -> Yellow -> Red
- Красные зоны = danger zones

**Position heatmap:**

- Monochrome scale
- Intensity показывает время проведенное

---

## Export функциональность

### GIF Creation

**Процесс:**

- Определяем tick range для экспорта
- Рендерим каждый frame viewer в высоком качестве
- Собираем frames в GIF используя библиотеку
- Оптимизация размера (лимиты для free users)
- Добавление watermark для free tier
- Сохранение в temporary storage
- Предоставление download link

**Настройки:**

- Resolution (480p, 720p, 1080p)
- FPS (10, 15, 30)
- Quality (low, medium, high)
- Max duration (10s free, 30s premium, unlimited pro)

### Video Export

**FFmpeg integration:**

- Рендер frames как PNG sequence
- FFmpeg encoding в MP4/WebM
- H.264 codec для compatibility
- Audio track с game sounds (если доступно)

**Queue management:**

- Export jobs в RabbitMQ queue
- Priority для premium users
- Progress tracking
- Notification при готовности

---

## Monitoring & Observability

### Prometheus Metrics

**Application metrics:**

- Request count по endpoints
- Request latency (p50, p95, p99)
- Error rate
- Active WebSocket connections
- Demo parsing throughput
- Queue depths (RabbitMQ)

**Business metrics:**

- Registered users
- Active users (DAU, MAU)
- Uploaded demos per day
- Parsed demos per day
- API usage по tier (free vspremium)

**Infrastructure metrics:**

- CPU, Memory, Disk usage
- Database connection pools
- Cache hit rate (Valkey)
- S3 upload/download bandwidth

### Grafana Dashboards

**Application health dashboard:**

- Service status (up/down)
- Error rates
- Response times
- Active connections

**Business metrics dashboard:**

- User growth
- Demo upload trends
- Most popular maps
- Peak usage times

**Performance dashboard:**

- Database query performance
- Cache effectiveness
- WebSocket performance
- Export job queue length

---

## Deployment Strategy

### Docker Compose для Development

**Single host deployment:**

- Все сервисы в docker-compose.yml
- Shared networks
- Volume mapping для development
- Hot reload для frontend и backend

### Production Deployment

**Kubernetes или Docker Swarm:**

- Отдельные deployments для каждого сервиса
- Horizontal auto-scaling для parser и analytics
- Load balancing для API gateway
- StatefulSets для databases
- PersistentVolumes для data

**Service scaling:**

- API Gateway: 2-3 replicas
- Demo Parser: 2-5 replicas (auto-scale based on queue)
- Analytics: 2-3 replicas
- Replay Service: 3-5 replicas (WebSocket heavy)
- Databases: Master-slave replication

---

## UI/UX Design с shadcn/ui

### Цветовая схема (предоставлена)

**Light mode:**

- Background: очень светлый фиолетовый
- Primary: яркий фиолетовый для кнопок и акцентов
- Карточки: легкий серо-фиолетовый
- Borders: тонкие светло-серые

**Dark mode:**

- Background: очень темный фиолетовый/синий
- Primary: такой же яркий фиолетовый
- Карточки: темнее background
- Borders: темно-серые с голубым оттенком

### Основные страницы

**Dashboard:**

- Карточки с ключевыми метриками
- График performance trend
- Recent matches list
- Quick actions (upload demo, view stats)

**Player Profile:**

- Header с avatar, имя, rank, FRAGGER Score
- Tabs: Overview, Detailed Stats, Weapons, Maps, Matches
- Radar chart для категорий навыков
- Comparison tool

**Match Analysis:**

- Match info header (карта, счет, дата)
- Tabs: Scoreboard, Timeline, Economy, Heatmaps, 2D Viewer
- Player cards с основной статистикой
- Round-by-round breakdown

**Demo Player (2D Viewer):**

- Full-screen карта
- Floating controls (playback, layers, tools)
- Collapsible sidebars (events, player info, bookmarks)
- Overlays (kill feed, score, economy)

**Leaderboards:**

- Filterable таблица
- Metric selector
- Timeframe selector
- Search by player name

---

## Future Features (AI Analyzer)

### Machine Learning Models

**Pattern Recognition:**

- Определение стандартных стратегий команд
- Распознавание execute patterns
- Fake detection patterns

**Play Style Analysis:**

- Clustering игроков по стилю
- Similarity matching
- Style evolution tracking

**Personalized Recommendations:**

- На основе weaknesses игрока
- Specific practice routines
- Position recommendations
- Weapon recommendations

**Video Highlights Generation:**

- Auto-detection best moments
- Intelligent clip cutting
- Montage creation

**Coaching AI:**

- Автоматические tips на основе gameplay
- Mistake identification
- Improvement suggestions
- Compare with pro players в similar situations

---

## Итоговая дорожная карта

### Phase 1: Foundation (4-6 недель)

- Docker infrastructure setup
- Database schemas
- Basic API gateway
- Demo parser integration с cs-demo-manager
- Simple frontend с shadcn/ui

### Phase 2: Core Features (6-8 недель)

- 2D Demo Viewer MVP
- Basic statistics calculation
- Match history и player profiles
- FACEIT integration
- Heatmaps generation

### Phase 3: Advanced Analytics (8-10 недель)

- Все продвинутые метрики
- FRAGGER Score
- Role detection
- Comparison tools
- Export functionality (GIF, video)

### Phase 4: Polish & Optimization (4-6 недель)

- Performance optimization
- UI/UX improvements
- Mobile responsiveness
- SEO optimization
- Documentation

### Phase 5: AI Features (12+ недель)

- ML models training
- Pattern recognition
- Coaching recommendations
- Auto-highlights
- Predictive analytics

---

Это полный, детальный промт для создания проекта Fragger без написания кода. Он охватывает все аспекты: архитектуру, функциональность, технологии, структуру, API, базы данных, и plan развития.
