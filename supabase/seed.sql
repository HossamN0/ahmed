-- بيانات المحتوى الأولية لفانوس (اتولّدت من النسخة الأولى من الموقع)

insert into public.site_blocks (key, value) values
  ('home', '{"title":"فانوس","tagline":"حيث يضيء *التعلّم* و*المتعة* كل ليلة","subtitle":"فيديوهات وقصص وألعاب تعليمية ممتعة للأطفال من ٣ إلى ٨ سنوات","search_placeholder":"ابحث عن فيديو، قصة، أو لعبة...","latest_title":"أحدث المحتوى","quick_links":[{"to":"/videos","label":"فيديوهات تعليمية","icon":"▶️"},{"to":"/stories","label":"قصص مصوّرة","icon":"📖"},{"to":"/games","label":"ألعاب تفاعلية","icon":"🎮"},{"to":"/activities","label":"أغاني وأنشطة","icon":"🎵"}]}'::jsonb),
  ('learn', '{"title":"Learn","tagline":"تعلّم مع *فانوس*","featured_title":"دروس مختارة لك","subtitle":"اختر موضوعك وابدأ رحلة التعلّم والاكتشاف"}'::jsonb);

insert into public.content_items (id, section, title, tags, duration, thumbnail, link, sort) values
  ('numbers-story', 'home_latest', 'حكاية الأرقام الممتعة', array['رياضيات', 'أطفال']::text[], '٠٥:٢٤', 'home/thumb-numbers.webp', null, 0),
  ('space-trip', 'home_latest', 'رحلة إلى الفضاء', array['علوم', 'استكشاف']::text[], '٠٤:١٠', 'home/thumb-space.webp', null, 1),
  ('letters-colors', 'home_latest', 'حروف وألوان', array['لغة عربية', 'إبداع']::text[], '٠٦:٣٥', 'home/thumb-letters.webp', null, 2),
  ('prophet-ishaq', 'learn_featured', 'قصة إسحاق عليه السلام', array['قصص الأنبياء', '٤٥ دقيقة']::text[], '٠٨:٤٥', 'learn/lesson-ishaq.webp', '/learn/islamic-stories/prophets/ishaq', 0),
  ('arabic-letters', 'learn_featured', 'حروف العربية', array['لغة عربية', 'للمبتدئين']::text[], '٠٦:٢٠', 'learn/lesson-arabic-letters.webp', '/learn/arabic/letters', 1),
  ('fun-numbers', 'learn_featured', 'أرقام ممتعة', array['رياضيات', 'أطفال']::text[], '٠٥:٣٠', 'learn/lesson-numbers.webp', '/learn/math/numbers', 2);

insert into public.categories (slug, title, short_title, orb_image, headline, tagline_en, subtitle, decor, topic_shape, lessons_layout, path, sort) values
  ('math', 'الرياضيات والحساب', 'الرياضيات', 'learn/cat-math.webp', null, null, 'عدّ، واجمع، واكتشف عالم الأرقام', array['1', '2', '3', '+', '×', '−', '÷']::text[], 'pill', 'three', '{"title":"مسار التعلّم","subtitle":"أكمل الدروس واجمع النجوم","reward":"chest","steps":[{"label":"","state":"todo"},{"label":"","state":"todo"},{"label":"","state":"todo"},{"label":"","state":"todo"}],"reward_image":"learn/reward-chest.webp"}'::jsonb, 3),
  ('arabic', 'اللغة العربية', 'اللغة العربية', 'learn/cat-arabic.webp', 'حروف وكلمات وقصص', null, 'تعلّم الحروف، اقرأ، اكتب، واكتشف جمال لغتنا', array['أ', 'ب', 'ت', 'ث', '✏️']::text[], 'pill', 'three', '{"title":"مسار التعلّم","subtitle":"أكمل الدروس واجمع النجوم","stars":"١٢٠ / ١٢٠ نجمة","reward":"chest","steps":[{"label":"درس ١","state":"done"},{"label":"درس ٢","state":"done"},{"label":"درس ٣","state":"done"},{"label":"درس ٤","state":"current"},{"label":"درس ٥","state":"locked"},{"label":"درس ٦","state":"locked"}],"reward_image":"learn/reward-chest.webp"}'::jsonb, 1),
  ('english', 'اللغة الإنجليزية', 'اللغة الإنجليزية', 'learn/cat-english.webp', null, 'English', 'تعلّم الحروف، الكلمات، وتحدث الإنجليزية بثقة', array['A', 'B', 'C', 'a', 'b']::text[], 'pill', 'three', '{"title":"مسار التعلّم","subtitle":"أكمل الدروس واجمع النجوم","stars":"١٢٠ / ١٢٠ نجمة","reward":"chest","steps":[{"label":"درس ١","state":"done"},{"label":"درس ٢","state":"done"},{"label":"درس ٣","state":"done"},{"label":"درس ٤","state":"current"},{"label":"درس ٥","state":"locked"},{"label":"درس ٦","state":"locked"}],"reward_image":"learn/reward-chest.webp"}'::jsonb, 2),
  ('science', 'العلوم والاكتشاف', 'العلوم والاكتشاف', 'learn/cat-science.webp', null, null, 'هيا نكتشف العالم حولنا', array['🪐', '🔬', '🌱', '💧', '🚀']::text[], 'circle', 'two', '{"title":"مسار النجوم","subtitle":"اجمع النجوم وتقدم خطوة بخطوة","reward":"trophy","steps":[{"label":"بدأنا","state":"done"},{"label":"اكتشفنا","state":"current"},{"label":"نتعلم","state":"locked"},{"label":"نجرب","state":"todo"},{"label":"بطل العلوم","state":"todo"}],"reward_image":"learn/reward-trophy.webp"}'::jsonb, 4),
  ('islamic-stories', 'موسوعة القصص الإسلامية', 'موسوعة القصص الإسلامية', 'learn/cat-islamic.webp', null, null, 'اختر بابك وابدأ الحكاية', array['🌙', '⭐', '📖', '🕌', '✨']::text[], 'circle', 'three', null, 0);

insert into public.topics (category_slug, slug, title, image, sort, layout, page_title, page_subtitle, tagline, decor, item_kind, lang, dir, meta, choose_title) values
  ('math', 'numbers', 'الأرقام والعدّ', 'learn/math-t1.webp', 0, 'items', 'الأرقام من ١ إلى ١٠', 'هيا نعدّ معًا', null, array['1', '2', '3', '🎵', '★']::text[], 'numbers', 'ar-SA', 'rtl', 'تعلّم، اسمع، وعدّ مع فانوس!', 'عدّ واختر'),
  ('math', 'add-subtract', 'الجمع والطرح', 'learn/math-t2.webp', 1, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('math', 'shapes', 'الأشكال الهندسية', 'learn/math-t3.webp', 2, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('math', 'compare', 'المقارنة والترتيب', 'learn/math-t4.webp', 3, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('math', 'measure-time', 'القياس والوقت', 'learn/math-t5.webp', 4, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('math', 'money', 'النقود والمسائل', 'learn/math-t6.webp', 5, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('arabic', 'letters', 'الحروف الهجائية', 'learn/arabic-t1.webp', 0, 'items', 'الحروف الهجائية', 'اختر حرفك وابدأ اللعب والتعلّم', null, array['أ', 'ب', '✏️', '★', 'ت']::text[], 'letters', 'ar-SA', 'rtl', 'درس ١ • ٤ دقائق • من ٤ إلى ٦ سنوات', 'اختر الصورة الصحيحة'),
  ('arabic', 'reading', 'القراءة', 'learn/arabic-t2.webp', 1, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('arabic', 'words', 'الكلمات', 'learn/arabic-t3.webp', 2, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('arabic', 'writing', 'الكتابة والخط', 'learn/arabic-t4.webp', 3, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('arabic', 'short-stories', 'القصص القصيرة', 'learn/arabic-t5.webp', 4, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('arabic', 'grammar', 'القواعد البسيطة', 'learn/arabic-t6.webp', 5, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('english', 'colors-shapes', 'الألوان والأشكال', 'learn/english-t1.webp', 0, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('english', 'first-words', 'الكلمات الأولى', 'learn/english-t2.webp', 1, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('english', 'abc', 'الحروف الإنجليزية ABC', 'learn/english-t3.webp', 2, 'items', 'الحروف الإنجليزية', null, '{"colored":"ABC","rest":" Letters"}'::jsonb, array['A', 'b', '★', 'c', '✏️']::text[], 'letters', 'en-US', 'ltr', 'درس ١ • ٤ دقائق • من ٤ إلى ٦ سنوات', 'اختر الصورة الصحيحة'),
  ('english', 'conversation', 'المحادثة البسيطة', 'learn/english-t4.webp', 3, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('english', 'family-school', 'العائلة والمدرسة', 'learn/english-t5.webp', 4, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('english', 'animals', 'الحيوانات', 'learn/english-t6.webp', 5, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('science', 'human-body', 'جسم الإنسان', 'learn/science-t1.webp', 0, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('science', 'animals-plants', 'الحيوانات والنباتات', 'learn/science-t2.webp', 1, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('science', 'space', 'الفضاء والكواكب', 'learn/science-t3.webp', 2, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('science', 'water-air', 'الماء والهواء', 'learn/science-t4.webp', 3, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('science', 'seasons-weather', 'الفصول والطقس', 'learn/science-t5.webp', 4, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('science', 'experiments', 'تجارب بسيطة', 'learn/science-t6.webp', 5, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'prophets', 'قصص الأنبياء', 'learn/islamic-t1.webp', 0, 'stories', 'قصص الأنبياء', 'حكايات تنير القلب', null, array['⭐', '🌙', '📖', '✨', '🕌']::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'seerah', 'السيرة النبوية', 'learn/islamic-t2.webp', 1, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'companions', 'الصحابة والصحابيات', 'learn/islamic-t3.webp', 2, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'quran-stories', 'قصص القرآن الكريم', 'learn/islamic-t4.webp', 3, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'past-nations', 'الأمم السابقة', 'learn/islamic-t5.webp', 4, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'morals', 'الأخلاق والقيم', 'learn/islamic-t6.webp', 5, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'worship', 'العبادات والدعاء', 'learn/islamic-t7.webp', 6, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'angels', 'الملائكة وعالم الغيب', 'learn/islamic-t8.webp', 7, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'animals-quran', 'الحيوانات في القرآن والسنة', 'learn/islamic-t9.webp', 8, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'battles', 'المعارك والبطولات', 'learn/islamic-t10.webp', 9, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null),
  ('islamic-stories', 'scholars', 'التابعون والعلماء والقادة', 'learn/islamic-t11.webp', 10, null, null, null, null, array[]::text[], null, 'ar-SA', 'rtl', null, null);

insert into public.lessons (id, category_slug, title, thumbnail, meta, duration, access, link, thumb_has_ui, sort) values
  ('math-count-1-10', 'math', 'عدّ من ١ إلى ١٠', 'learn/math-l1.webp', array[]::text[], null, null, null, true, 0),
  ('math-add-apples', 'math', 'اجمع التفاحات', 'learn/math-l2.webp', array[]::text[], null, null, null, true, 1),
  ('math-know-shapes', 'math', 'تعرّف على الأشكال', 'learn/math-l3.webp', array[]::text[], null, null, null, true, 2),
  ('arabic-alef', 'arabic', 'حرف الألف', 'learn/arabic-l1.webp', array['حروف', 'من ٤ إلى ٦ سنوات']::text[], '٠٤:٣٠', 'free', null, true, 0),
  ('arabic-first-words', 'arabic', 'كلماتي الأولى', 'learn/arabic-l2.webp', array['كلمات', 'من ٤ إلى ٧ سنوات']::text[], '٠٥:٠٠', 'free', null, true, 1),
  ('arabic-read-story', 'arabic', 'أقرأ قصة قصيرة', 'learn/arabic-l3.webp', array['قصص', 'من ٥ إلى ٨ سنوات']::text[], '٠٦:٤٥', 'locked', null, true, 2),
  ('english-letter-a', 'english', 'حرف A', 'learn/english-l1.webp', array['حروف', 'من ٤ إلى ٦ سنوات']::text[], '٠٤:٣٠', 'free', null, true, 0),
  ('english-colors', 'english', 'الألوان', 'learn/english-l2.webp', array['ألوان', 'من ٤ إلى ٧ سنوات']::text[], '٠٥:٠٠', 'free', null, true, 1),
  ('english-animals', 'english', 'الحيوانات', 'learn/english-l3.webp', array['كلمات', 'من ٥ إلى ٨ سنوات']::text[], '٠٦:١٥', 'locked', null, true, 2),
  ('science-plant-growth', 'science', 'كيف ينمو النبات؟', 'learn/science-l1.webp', array['٦ - ٩ سنوات']::text[], '٨ دقائق', 'free', null, true, 0),
  ('science-moon-trip', 'science', 'رحلة إلى القمر', 'learn/science-l2.webp', array['٦ - ٩ سنوات']::text[], '١٠ دقائق', null, null, true, 1),
  ('science-water-cycle', 'science', 'دورة الماء', 'learn/science-l3.webp', array['٥ - ٨ سنوات']::text[], '٩ دقائق', null, null, true, 2),
  ('science-five-senses', 'science', 'حواسي الخمس', 'learn/science-l4.webp', array['٤ - ٧ سنوات']::text[], '٧ دقائق', null, null, true, 3);

insert into public.topic_items (topic_id, slug, sort, char, name, say, examples, image, featured_title, featured_desc, lesson_title, lesson_subtitle) values
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '1', 0, '١', 'واحد', 'واحد', '[{"word":"تفاحة واحدة","emoji":"🍎","count":1},{"word":"نجمة واحدة","emoji":"⭐","count":1},{"word":"قمر واحد","emoji":"🌙","count":1}]'::jsonb, 'topics/numbers-featured.webp', 'الرقم ١', 'تفاحٌ واحدٌ لذيذ', 'الرقم ١', 'هيا نتعلّم الرقم ١ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '2', 1, '٢', 'اثنان', 'اثنان', '[{"word":"تفاحتان","emoji":"🍎","count":2},{"word":"نجمتان","emoji":"⭐","count":2},{"word":"سمكتان","emoji":"🐟","count":2}]'::jsonb, null, 'الرقم ٢', 'اثنان تفاحات لذيذة', 'الرقم ٢', 'هيا نتعلّم الرقم ٢ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '3', 2, '٣', 'ثلاثة', 'ثلاثة', '[{"word":"ثلاث تفاحات","emoji":"🍎","count":3},{"word":"ثلاث نجمات","emoji":"⭐","count":3},{"word":"ثلاث سمكات","emoji":"🐟","count":3}]'::jsonb, null, 'الرقم ٣', 'ثلاثة تفاحات لذيذة', 'الرقم ٣', 'هيا نتعلّم الرقم ٣ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '4', 3, '٤', 'أربعة', 'أربعة', '[{"word":"أربع تفاحات","emoji":"🍎","count":4},{"word":"أربع نجمات","emoji":"⭐","count":4},{"word":"أربع سمكات","emoji":"🐟","count":4}]'::jsonb, null, 'الرقم ٤', 'أربعة تفاحات لذيذة', 'الرقم ٤', 'هيا نتعلّم الرقم ٤ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '5', 4, '٥', 'خمسة', 'خمسة', '[{"word":"خمس تفاحات","emoji":"🍎","count":5},{"word":"خمس نجمات","emoji":"⭐","count":5},{"word":"خمس سمكات","emoji":"🐟","count":5}]'::jsonb, null, 'الرقم ٥', 'خمسة تفاحات لذيذة', 'الرقم ٥', 'هيا نتعلّم الرقم ٥ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '6', 5, '٦', 'ستة', 'ستة', '[{"word":"ست تفاحات","emoji":"🍎","count":6},{"word":"ست نجمات","emoji":"⭐","count":6},{"word":"ست سمكات","emoji":"🐟","count":6}]'::jsonb, null, 'الرقم ٦', 'ستة تفاحات لذيذة', 'الرقم ٦', 'هيا نتعلّم الرقم ٦ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '7', 6, '٧', 'سبعة', 'سبعة', '[{"word":"سبع تفاحات","emoji":"🍎","count":7},{"word":"سبع نجمات","emoji":"⭐","count":7},{"word":"سبع سمكات","emoji":"🐟","count":7}]'::jsonb, null, 'الرقم ٧', 'سبعة تفاحات لذيذة', 'الرقم ٧', 'هيا نتعلّم الرقم ٧ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '8', 7, '٨', 'ثمانية', 'ثمانية', '[{"word":"ثماني تفاحات","emoji":"🍎","count":8},{"word":"ثماني نجمات","emoji":"⭐","count":8},{"word":"ثماني سمكات","emoji":"🐟","count":8}]'::jsonb, null, 'الرقم ٨', 'ثمانية تفاحات لذيذة', 'الرقم ٨', 'هيا نتعلّم الرقم ٨ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '9', 8, '٩', 'تسعة', 'تسعة', '[{"word":"تسع تفاحات","emoji":"🍎","count":9},{"word":"تسع نجمات","emoji":"⭐","count":9},{"word":"تسع سمكات","emoji":"🐟","count":9}]'::jsonb, null, 'الرقم ٩', 'تسعة تفاحات لذيذة', 'الرقم ٩', 'هيا نتعلّم الرقم ٩ مع فانوس!'),
  ((select id from public.topics where category_slug = 'math' and slug = 'numbers'), '10', 9, '١٠', 'عشرة', 'عشرة', '[{"word":"عشر تفاحات","emoji":"🍎","count":10},{"word":"عشر نجمات","emoji":"⭐","count":10},{"word":"عشر سمكات","emoji":"🐟","count":10}]'::jsonb, null, 'الرقم ١٠', 'عشرة تفاحات لذيذة', 'الرقم ١٠', 'هيا نتعلّم الرقم ١٠ مع فانوس!');

insert into public.topic_items (topic_id, slug, sort, char, name, say, examples, image, featured_title, featured_desc, lesson_title, lesson_subtitle) values
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '1', 0, 'أ', 'ألف', 'ألف. أسد', '[{"word":"أسد","emoji":"🦁","count":1},{"word":"أرنب","emoji":"🐰","count":1},{"word":"أناناس","emoji":"🍍","count":1}]'::jsonb, 'topics/arabic-featured.webp', 'حرف ألف', 'تعلّم حرف ألف مع الصوت والصورة والأمثلة', 'حرف ألف', 'أ مثل أسد وأرنب وأناناس'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '2', 1, 'ب', 'باء', 'باء. بطة', '[{"word":"بطة","emoji":"🦆","count":1},{"word":"بقرة","emoji":"🐄","count":1},{"word":"بيت","emoji":"🏠","count":1}]'::jsonb, null, 'حرف باء', 'تعلّم حرف باء مع الصوت والصورة والأمثلة', 'حرف باء', 'ب مثل بطة وبقرة وبيت'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '3', 2, 'ت', 'تاء', 'تاء. تفاحة', '[{"word":"تفاحة","emoji":"🍎","count":1},{"word":"تمساح","emoji":"🐊","count":1},{"word":"تاج","emoji":"👑","count":1}]'::jsonb, null, 'حرف تاء', 'تعلّم حرف تاء مع الصوت والصورة والأمثلة', 'حرف تاء', 'ت مثل تفاحة وتمساح وتاج'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '4', 3, 'ث', 'ثاء', 'ثاء. ثعلب', '[{"word":"ثعلب","emoji":"🦊","count":1},{"word":"ثوم","emoji":"🧄","count":1},{"word":"ثلج","emoji":"❄️","count":1}]'::jsonb, null, 'حرف ثاء', 'تعلّم حرف ثاء مع الصوت والصورة والأمثلة', 'حرف ثاء', 'ث مثل ثعلب وثوم وثلج'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '5', 4, 'ج', 'جيم', 'جيم. جمل', '[{"word":"جمل","emoji":"🐫","count":1},{"word":"جزر","emoji":"🥕","count":1},{"word":"جبل","emoji":"⛰️","count":1}]'::jsonb, null, 'حرف جيم', 'تعلّم حرف جيم مع الصوت والصورة والأمثلة', 'حرف جيم', 'ج مثل جمل وجزر وجبل'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '6', 5, 'ح', 'حاء', 'حاء. حصان', '[{"word":"حصان","emoji":"🐴","count":1},{"word":"حوت","emoji":"🐋","count":1},{"word":"حليب","emoji":"🥛","count":1}]'::jsonb, null, 'حرف حاء', 'تعلّم حرف حاء مع الصوت والصورة والأمثلة', 'حرف حاء', 'ح مثل حصان وحوت وحليب'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '7', 6, 'خ', 'خاء', 'خاء. خروف', '[{"word":"خروف","emoji":"🐑","count":1},{"word":"خيار","emoji":"🥒","count":1},{"word":"خبز","emoji":"🍞","count":1}]'::jsonb, null, 'حرف خاء', 'تعلّم حرف خاء مع الصوت والصورة والأمثلة', 'حرف خاء', 'خ مثل خروف وخيار وخبز'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '8', 7, 'د', 'دال', 'دال. دب', '[{"word":"دب","emoji":"🐻","count":1},{"word":"دجاجة","emoji":"🐔","count":1},{"word":"دلفين","emoji":"🐬","count":1}]'::jsonb, null, 'حرف دال', 'تعلّم حرف دال مع الصوت والصورة والأمثلة', 'حرف دال', 'د مثل دب ودجاجة ودلفين'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '9', 8, 'ذ', 'ذال', 'ذال. ذرة', '[{"word":"ذرة","emoji":"🌽","count":1},{"word":"ذئب","emoji":"🐺","count":1},{"word":"ذهب","emoji":"🪙","count":1}]'::jsonb, null, 'حرف ذال', 'تعلّم حرف ذال مع الصوت والصورة والأمثلة', 'حرف ذال', 'ذ مثل ذرة وذئب وذهب'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '10', 9, 'ر', 'راء', 'راء. ريشة', '[{"word":"ريشة","emoji":"🪶","count":1},{"word":"روبوت","emoji":"🤖","count":1},{"word":"رمل","emoji":"🏖️","count":1}]'::jsonb, null, 'حرف راء', 'تعلّم حرف راء مع الصوت والصورة والأمثلة', 'حرف راء', 'ر مثل ريشة وروبوت ورمل'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '11', 10, 'ز', 'زاي', 'زاي. زرافة', '[{"word":"زرافة","emoji":"🦒","count":1},{"word":"زهرة","emoji":"🌼","count":1},{"word":"زيتون","emoji":"🫒","count":1}]'::jsonb, null, 'حرف زاي', 'تعلّم حرف زاي مع الصوت والصورة والأمثلة', 'حرف زاي', 'ز مثل زرافة وزهرة وزيتون'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '12', 11, 'س', 'سين', 'سين. سمكة', '[{"word":"سمكة","emoji":"🐟","count":1},{"word":"سيارة","emoji":"🚗","count":1},{"word":"ساعة","emoji":"⌚","count":1}]'::jsonb, null, 'حرف سين', 'تعلّم حرف سين مع الصوت والصورة والأمثلة', 'حرف سين', 'س مثل سمكة وسيارة وساعة'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '13', 12, 'ش', 'شين', 'شين. شمس', '[{"word":"شمس","emoji":"☀️","count":1},{"word":"شجرة","emoji":"🌳","count":1},{"word":"شمعة","emoji":"🕯️","count":1}]'::jsonb, null, 'حرف شين', 'تعلّم حرف شين مع الصوت والصورة والأمثلة', 'حرف شين', 'ش مثل شمس وشجرة وشمعة'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '14', 13, 'ص', 'صاد', 'صاد. صاروخ', '[{"word":"صاروخ","emoji":"🚀","count":1},{"word":"صقر","emoji":"🦅","count":1},{"word":"صندوق","emoji":"📦","count":1}]'::jsonb, null, 'حرف صاد', 'تعلّم حرف صاد مع الصوت والصورة والأمثلة', 'حرف صاد', 'ص مثل صاروخ وصقر وصندوق'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '15', 14, 'ض', 'ضاد', 'ضاد. ضفدع', '[{"word":"ضفدع","emoji":"🐸","count":1},{"word":"ضوء","emoji":"💡","count":1},{"word":"ضرس","emoji":"🦷","count":1}]'::jsonb, null, 'حرف ضاد', 'تعلّم حرف ضاد مع الصوت والصورة والأمثلة', 'حرف ضاد', 'ض مثل ضفدع وضوء وضرس'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '16', 15, 'ط', 'طاء', 'طاء. طائرة', '[{"word":"طائرة","emoji":"✈️","count":1},{"word":"طاووس","emoji":"🦚","count":1},{"word":"طماطم","emoji":"🍅","count":1}]'::jsonb, null, 'حرف طاء', 'تعلّم حرف طاء مع الصوت والصورة والأمثلة', 'حرف طاء', 'ط مثل طائرة وطاووس وطماطم'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '17', 16, 'ظ', 'ظاء', 'ظاء. ظرف', '[{"word":"ظرف","emoji":"✉️","count":1},{"word":"ظبي","emoji":"🦌","count":1},{"word":"ظل","emoji":"⛱️","count":1}]'::jsonb, null, 'حرف ظاء', 'تعلّم حرف ظاء مع الصوت والصورة والأمثلة', 'حرف ظاء', 'ظ مثل ظرف وظبي وظل'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '18', 17, 'ع', 'عين', 'عين. عنب', '[{"word":"عنب","emoji":"🍇","count":1},{"word":"عصفور","emoji":"🐦","count":1},{"word":"عين","emoji":"👁️","count":1}]'::jsonb, null, 'حرف عين', 'تعلّم حرف عين مع الصوت والصورة والأمثلة', 'حرف عين', 'ع مثل عنب وعصفور وعين'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '19', 18, 'غ', 'غين', 'غين. غيمة', '[{"word":"غيمة","emoji":"☁️","count":1},{"word":"غزال","emoji":"🦌","count":1},{"word":"غراب","emoji":"🐦‍⬛","count":1}]'::jsonb, null, 'حرف غين', 'تعلّم حرف غين مع الصوت والصورة والأمثلة', 'حرف غين', 'غ مثل غيمة وغزال وغراب'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '20', 19, 'ف', 'فاء', 'فاء. فيل', '[{"word":"فيل","emoji":"🐘","count":1},{"word":"فراشة","emoji":"🦋","count":1},{"word":"فراولة","emoji":"🍓","count":1}]'::jsonb, null, 'حرف فاء', 'تعلّم حرف فاء مع الصوت والصورة والأمثلة', 'حرف فاء', 'ف مثل فيل وفراشة وفراولة'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '21', 20, 'ق', 'قاف', 'قاف. قمر', '[{"word":"قمر","emoji":"🌙","count":1},{"word":"قطة","emoji":"🐱","count":1},{"word":"قلم","emoji":"✏️","count":1}]'::jsonb, null, 'حرف قاف', 'تعلّم حرف قاف مع الصوت والصورة والأمثلة', 'حرف قاف', 'ق مثل قمر وقطة وقلم'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '22', 21, 'ك', 'كاف', 'كاف. كتاب', '[{"word":"كتاب","emoji":"📖","count":1},{"word":"كلب","emoji":"🐶","count":1},{"word":"كرة","emoji":"⚽","count":1}]'::jsonb, null, 'حرف كاف', 'تعلّم حرف كاف مع الصوت والصورة والأمثلة', 'حرف كاف', 'ك مثل كتاب وكلب وكرة'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '23', 22, 'ل', 'لام', 'لام. ليمون', '[{"word":"ليمون","emoji":"🍋","count":1},{"word":"لعبة","emoji":"🧸","count":1},{"word":"لحم","emoji":"🥩","count":1}]'::jsonb, null, 'حرف لام', 'تعلّم حرف لام مع الصوت والصورة والأمثلة', 'حرف لام', 'ل مثل ليمون ولعبة ولحم'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '24', 23, 'م', 'ميم', 'ميم. موز', '[{"word":"موز","emoji":"🍌","count":1},{"word":"مفتاح","emoji":"🔑","count":1},{"word":"مظلة","emoji":"☂️","count":1}]'::jsonb, null, 'حرف ميم', 'تعلّم حرف ميم مع الصوت والصورة والأمثلة', 'حرف ميم', 'م مثل موز ومفتاح ومظلة'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '25', 24, 'ن', 'نون', 'نون. نحلة', '[{"word":"نحلة","emoji":"🐝","count":1},{"word":"نمر","emoji":"🐯","count":1},{"word":"نجمة","emoji":"⭐","count":1}]'::jsonb, null, 'حرف نون', 'تعلّم حرف نون مع الصوت والصورة والأمثلة', 'حرف نون', 'ن مثل نحلة ونمر ونجمة'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '26', 25, 'هـ', 'هاء', 'هاء. هدية', '[{"word":"هدية","emoji":"🎁","count":1},{"word":"هاتف","emoji":"📱","count":1},{"word":"هرم","emoji":"🔺","count":1}]'::jsonb, null, 'حرف هاء', 'تعلّم حرف هاء مع الصوت والصورة والأمثلة', 'حرف هاء', 'هـ مثل هدية وهاتف وهرم'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '27', 26, 'و', 'واو', 'واو. وردة', '[{"word":"وردة","emoji":"🌹","count":1},{"word":"وجه","emoji":"😊","count":1},{"word":"ولد","emoji":"👦","count":1}]'::jsonb, null, 'حرف واو', 'تعلّم حرف واو مع الصوت والصورة والأمثلة', 'حرف واو', 'و مثل وردة ووجه وولد'),
  ((select id from public.topics where category_slug = 'arabic' and slug = 'letters'), '28', 27, 'ي', 'ياء', 'ياء. يد', '[{"word":"يد","emoji":"✋","count":1},{"word":"يمامة","emoji":"🕊️","count":1},{"word":"يقطين","emoji":"🎃","count":1}]'::jsonb, null, 'حرف ياء', 'تعلّم حرف ياء مع الصوت والصورة والأمثلة', 'حرف ياء', 'ي مثل يد ويمامة ويقطين');

insert into public.topic_items (topic_id, slug, sort, char, name, say, examples, image, featured_title, featured_desc, lesson_title, lesson_subtitle) values
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'a', 0, 'A', 'A', 'A. Apple', '[{"word":"Apple","emoji":"🍎","count":1},{"word":"Ant","emoji":"🐜","count":1},{"word":"Alligator","emoji":"🐊","count":1}]'::jsonb, 'topics/english-featured.webp', 'حرف A', 'تعلّم حرف A مع الصوت والصورة والأمثلة', 'حرف A', 'A Apple و Ant و Alligator'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'b', 1, 'B', 'B', 'B. Ball', '[{"word":"Ball","emoji":"⚽","count":1},{"word":"Banana","emoji":"🍌","count":1},{"word":"Bear","emoji":"🐻","count":1}]'::jsonb, null, 'حرف B', 'تعلّم حرف B مع الصوت والصورة والأمثلة', 'حرف B', 'B Ball و Banana و Bear'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'c', 2, 'C', 'C', 'C. Cat', '[{"word":"Cat","emoji":"🐱","count":1},{"word":"Car","emoji":"🚗","count":1},{"word":"Cake","emoji":"🎂","count":1}]'::jsonb, null, 'حرف C', 'تعلّم حرف C مع الصوت والصورة والأمثلة', 'حرف C', 'C Cat و Car و Cake'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'd', 3, 'D', 'D', 'D. Dog', '[{"word":"Dog","emoji":"🐶","count":1},{"word":"Duck","emoji":"🦆","count":1},{"word":"Drum","emoji":"🥁","count":1}]'::jsonb, null, 'حرف D', 'تعلّم حرف D مع الصوت والصورة والأمثلة', 'حرف D', 'D Dog و Duck و Drum'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'e', 4, 'E', 'E', 'E. Elephant', '[{"word":"Elephant","emoji":"🐘","count":1},{"word":"Egg","emoji":"🥚","count":1},{"word":"Eagle","emoji":"🦅","count":1}]'::jsonb, null, 'حرف E', 'تعلّم حرف E مع الصوت والصورة والأمثلة', 'حرف E', 'E Elephant و Egg و Eagle'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'f', 5, 'F', 'F', 'F. Fish', '[{"word":"Fish","emoji":"🐟","count":1},{"word":"Frog","emoji":"🐸","count":1},{"word":"Flower","emoji":"🌸","count":1}]'::jsonb, null, 'حرف F', 'تعلّم حرف F مع الصوت والصورة والأمثلة', 'حرف F', 'F Fish و Frog و Flower'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'g', 6, 'G', 'G', 'G. Giraffe', '[{"word":"Giraffe","emoji":"🦒","count":1},{"word":"Grapes","emoji":"🍇","count":1},{"word":"Gift","emoji":"🎁","count":1}]'::jsonb, null, 'حرف G', 'تعلّم حرف G مع الصوت والصورة والأمثلة', 'حرف G', 'G Giraffe و Grapes و Gift'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'h', 7, 'H', 'H', 'H. House', '[{"word":"House","emoji":"🏠","count":1},{"word":"Horse","emoji":"🐴","count":1},{"word":"Hat","emoji":"🎩","count":1}]'::jsonb, null, 'حرف H', 'تعلّم حرف H مع الصوت والصورة والأمثلة', 'حرف H', 'H House و Horse و Hat'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'i', 8, 'I', 'I', 'I. Ice cream', '[{"word":"Ice cream","emoji":"🍦","count":1},{"word":"Insect","emoji":"🐞","count":1},{"word":"Island","emoji":"🏝️","count":1}]'::jsonb, null, 'حرف I', 'تعلّم حرف I مع الصوت والصورة والأمثلة', 'حرف I', 'I Ice cream و Insect و Island'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'j', 9, 'J', 'J', 'J. Juice', '[{"word":"Juice","emoji":"🧃","count":1},{"word":"Jellyfish","emoji":"🪼","count":1},{"word":"Jacket","emoji":"🧥","count":1}]'::jsonb, null, 'حرف J', 'تعلّم حرف J مع الصوت والصورة والأمثلة', 'حرف J', 'J Juice و Jellyfish و Jacket'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'k', 10, 'K', 'K', 'K. Kite', '[{"word":"Kite","emoji":"🪁","count":1},{"word":"Key","emoji":"🔑","count":1},{"word":"Kangaroo","emoji":"🦘","count":1}]'::jsonb, null, 'حرف K', 'تعلّم حرف K مع الصوت والصورة والأمثلة', 'حرف K', 'K Kite و Key و Kangaroo'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'l', 11, 'L', 'L', 'L. Lion', '[{"word":"Lion","emoji":"🦁","count":1},{"word":"Leaf","emoji":"🍃","count":1},{"word":"Lemon","emoji":"🍋","count":1}]'::jsonb, null, 'حرف L', 'تعلّم حرف L مع الصوت والصورة والأمثلة', 'حرف L', 'L Lion و Leaf و Lemon'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'm', 12, 'M', 'M', 'M. Monkey', '[{"word":"Monkey","emoji":"🐒","count":1},{"word":"Moon","emoji":"🌙","count":1},{"word":"Milk","emoji":"🥛","count":1}]'::jsonb, null, 'حرف M', 'تعلّم حرف M مع الصوت والصورة والأمثلة', 'حرف M', 'M Monkey و Moon و Milk'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'n', 13, 'N', 'N', 'N. Nest', '[{"word":"Nest","emoji":"🪺","count":1},{"word":"Nose","emoji":"👃","count":1},{"word":"Nut","emoji":"🥜","count":1}]'::jsonb, null, 'حرف N', 'تعلّم حرف N مع الصوت والصورة والأمثلة', 'حرف N', 'N Nest و Nose و Nut'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'o', 14, 'O', 'O', 'O. Orange', '[{"word":"Orange","emoji":"🍊","count":1},{"word":"Owl","emoji":"🦉","count":1},{"word":"Octopus","emoji":"🐙","count":1}]'::jsonb, null, 'حرف O', 'تعلّم حرف O مع الصوت والصورة والأمثلة', 'حرف O', 'O Orange و Owl و Octopus'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'p', 15, 'P', 'P', 'P. Penguin', '[{"word":"Penguin","emoji":"🐧","count":1},{"word":"Pizza","emoji":"🍕","count":1},{"word":"Pig","emoji":"🐷","count":1}]'::jsonb, null, 'حرف P', 'تعلّم حرف P مع الصوت والصورة والأمثلة', 'حرف P', 'P Penguin و Pizza و Pig'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'q', 16, 'Q', 'Q', 'Q. Queen', '[{"word":"Queen","emoji":"👑","count":1},{"word":"Question","emoji":"❓","count":1},{"word":"Quiet","emoji":"🤫","count":1}]'::jsonb, null, 'حرف Q', 'تعلّم حرف Q مع الصوت والصورة والأمثلة', 'حرف Q', 'Q Queen و Question و Quiet'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'r', 17, 'R', 'R', 'R. Rabbit', '[{"word":"Rabbit","emoji":"🐰","count":1},{"word":"Rainbow","emoji":"🌈","count":1},{"word":"Robot","emoji":"🤖","count":1}]'::jsonb, null, 'حرف R', 'تعلّم حرف R مع الصوت والصورة والأمثلة', 'حرف R', 'R Rabbit و Rainbow و Robot'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 's', 18, 'S', 'S', 'S. Sun', '[{"word":"Sun","emoji":"☀️","count":1},{"word":"Star","emoji":"⭐","count":1},{"word":"Snake","emoji":"🐍","count":1}]'::jsonb, null, 'حرف S', 'تعلّم حرف S مع الصوت والصورة والأمثلة', 'حرف S', 'S Sun و Star و Snake'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 't', 19, 'T', 'T', 'T. Tiger', '[{"word":"Tiger","emoji":"🐯","count":1},{"word":"Tree","emoji":"🌳","count":1},{"word":"Train","emoji":"🚂","count":1}]'::jsonb, null, 'حرف T', 'تعلّم حرف T مع الصوت والصورة والأمثلة', 'حرف T', 'T Tiger و Tree و Train'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'u', 20, 'U', 'U', 'U. Umbrella', '[{"word":"Umbrella","emoji":"☂️","count":1},{"word":"Unicorn","emoji":"🦄","count":1},{"word":"Up","emoji":"⬆️","count":1}]'::jsonb, null, 'حرف U', 'تعلّم حرف U مع الصوت والصورة والأمثلة', 'حرف U', 'U Umbrella و Unicorn و Up'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'v', 21, 'V', 'V', 'V. Violin', '[{"word":"Violin","emoji":"🎻","count":1},{"word":"Van","emoji":"🚐","count":1},{"word":"Volcano","emoji":"🌋","count":1}]'::jsonb, null, 'حرف V', 'تعلّم حرف V مع الصوت والصورة والأمثلة', 'حرف V', 'V Violin و Van و Volcano'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'w', 22, 'W', 'W', 'W. Whale', '[{"word":"Whale","emoji":"🐋","count":1},{"word":"Watch","emoji":"⌚","count":1},{"word":"Watermelon","emoji":"🍉","count":1}]'::jsonb, null, 'حرف W', 'تعلّم حرف W مع الصوت والصورة والأمثلة', 'حرف W', 'W Whale و Watch و Watermelon'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'x', 23, 'X', 'X', 'X. Xylophone', '[{"word":"Xylophone","emoji":"🎼","count":1},{"word":"X-ray","emoji":"🩻","count":1},{"word":"Xmas tree","emoji":"🎄","count":1}]'::jsonb, null, 'حرف X', 'تعلّم حرف X مع الصوت والصورة والأمثلة', 'حرف X', 'X Xylophone و X-ray و Xmas tree'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'y', 24, 'Y', 'Y', 'Y. Yo-yo', '[{"word":"Yo-yo","emoji":"🪀","count":1},{"word":"Yak","emoji":"🐃","count":1},{"word":"Yacht","emoji":"🛥️","count":1}]'::jsonb, null, 'حرف Y', 'تعلّم حرف Y مع الصوت والصورة والأمثلة', 'حرف Y', 'Y Yo-yo و Yak و Yacht'),
  ((select id from public.topics where category_slug = 'english' and slug = 'abc'), 'z', 25, 'Z', 'Z', 'Z. Zebra', '[{"word":"Zebra","emoji":"🦓","count":1},{"word":"Zero","emoji":"0️⃣","count":1},{"word":"Zipper","emoji":"🤐","count":1}]'::jsonb, null, 'حرف Z', 'تعلّم حرف Z مع الصوت والصورة والأمثلة', 'حرف Z', 'Z Zebra و Zero و Zipper');

insert into public.count_nouns (id, one, two, many, emoji) values
  (1, 'تفاحة واحدة', 'تفاحتان', 'تفاحات', '🍎'),
  (2, 'نجمة واحدة', 'نجمتان', 'نجمات', '⭐'),
  (3, 'سمكة واحدة', 'سمكتان', 'سمكات', '🐟'),
  (4, 'وردة واحدة', 'وردتان', 'وردات', '🌸'),
  (5, 'بطة واحدة', 'بطتان', 'بطات', '🦆');

insert into public.stories (topic_id, slug, sort, prophet, title, image, image_wide, coloring_image, age_min, age_max, minutes, free, summary, value, question, activity) values
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'adam', 0, 'آدم', 'قصة آدم عليه السلام', 'stories/adam.webp', 'stories/adam-wide.webp', null, 4, 8, 10, false, 'أول إنسان خلقه الله، علّمه الأسماء كلها، ونتعلم منه إن اللي يغلط يرجع لربنا ويتوب.', 'التوبة والاعتراف بالخطأ', '{"q":"ماذا فعل آدم عليه السلام بعد أن أخطأ؟","options":["تاب واستغفر الله","غضب واختبأ","لام غيره"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم شجرة جميلة فيها ثمار","واكتب: أستغفر الله"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'nuh', 1, 'نوح', 'قصة نوح عليه السلام', 'stories/nuh.webp', 'stories/nuh-wide.webp', null, 5, 9, 12, false, 'نبي الله نوح دعا قومه سنين طويلة بصبر، وبنى السفينة بأمر الله فنجّاه الله والمؤمنين.', 'الصبر وطاعة الله', '{"q":"ماذا بنى نوح عليه السلام بأمر الله؟","options":["سفينة كبيرة","قصرًا عاليًا","سورًا حول المدينة"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم السفينة والحيوانات","ولوّن قوس قزح في السماء"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'ibrahim', 2, 'إبراهيم', 'قصة إبراهيم عليه السلام', 'stories/ibrahim.webp', 'stories/ibrahim-wide.webp', null, 5, 9, 11, false, 'خليل الله إبراهيم، فكّر وعرف إن الله هو الخالق، ونجّاه الله من النار، وبنى الكعبة.', 'التوحيد والشجاعة في الحق', '{"q":"ماذا قال الله للنار؟","options":["كوني بردًا وسلامًا","اشتعلي أكثر","انطفئي غدًا"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم الكعبة والنجوم","واكتب: الله أكبر"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'ishaq', 3, 'إسحاق', 'قصة إسحاق عليه السلام', 'stories/ishaq.webp', 'stories/ishaq-wide.webp', 'stories/coloring.webp', 4, 7, 8, true, 'حكاية جميلة عن نبي الله إسحاق عليه السلام، نتعلم فيها كيف كان صابرًا وشاكرًا لله، وكيف رزقه الله بالذرية الصالحة، قصة دافئة تناسب الأطفال.', 'الصبر وبر الوالدين', '{"q":"ماذا تعلمنا من قصة إسحاق عليه السلام؟","options":["الصبر وشكر الله","الكذب والغضب","الاستسلام وترك الصلاة"],"answer":0}'::jsonb, '{"title":"لوّن وارسم واكتب","lines":["ارسم نفسك تساعد والديك","ولوّن الصورة"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'yaqub', 4, 'يعقوب', 'قصة يعقوب عليه السلام', 'stories/yaqub.webp', 'stories/yaqub-wide.webp', null, 4, 7, 9, false, 'نبي الله يعقوب، أبو يوسف، صبر صبرًا جميلًا وما فقدش الأمل في رحمة الله أبدًا.', 'الصبر والأمل', '{"q":"ماذا قال يعقوب عليه السلام عندما حزن؟","options":["فصبرٌ جميل","لن أسامح أحدًا","سأترك الدعاء"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم عائلتك معًا","واكتب: الحمد لله"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'yusuf', 5, 'يوسف', 'قصة يوسف عليه السلام', 'stories/yusuf.webp', 'stories/yusuf-wide.webp', null, 5, 9, 13, false, 'يوسف الصدّيق، من البئر إلى أعلى مكانة في مصر، وسامح إخوته في الآخر.', 'العفو والصبر', '{"q":"ماذا فعل يوسف مع إخوته في النهاية؟","options":["سامحهم","عاقبهم","رفض أن يراهم"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم الشمس والقمر والنجوم","وعدّ النجوم: كم نجمة؟"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'musa', 6, 'موسى', 'قصة موسى عليه السلام', 'stories/musa.webp', 'stories/musa-wide.webp', null, 6, 10, 12, false, 'كليم الله موسى، نجّاه الله وهو صغير في النهر، وشقّ له البحر بعصاه.', 'الثقة بالله', '{"q":"ماذا حدث عندما ضرب موسى البحر بعصاه؟","options":["انشق البحر طريقًا","هبّت عاصفة","نزل المطر"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم البحر وهو منشق","ولوّن الموج بالأزرق"]}'::jsonb),
  ((select id from public.topics where category_slug = 'islamic-stories' and slug = 'prophets'), 'isa', 7, 'عيسى', 'قصة عيسى عليه السلام', 'stories/isa.webp', 'stories/isa-wide.webp', null, 5, 9, 10, false, 'نبي الله عيسى ابن مريم، تكلّم في المهد، وكان رحيمًا بالناس وبارًّا بأمه.', 'الرحمة وبر الأم', '{"q":"بماذا وصف عيسى نفسه وهو في المهد؟","options":["إني عبد الله","إني ملك","إني لا أعرف"],"answer":0}'::jsonb, '{"title":"لوّن وارسم","lines":["ارسم نخلة فيها رطب","واكتب: رب ارحم أمي"]}'::jsonb);

insert into public.story_scenes (story_id, scenes) values
  ((select id from public.stories where slug = 'adam'), array['خلق الله تعالى آدم عليه السلام من طين، ونفخ فيه من روحه، فكان أول إنسان على الأرض.', 'علّم الله آدمَ أسماء الأشياء كلها، فعرف اسم الشجر والجبال والحيوانات.', 'أمر الله الملائكة أن يسجدوا لآدم، فسجدوا كلهم إلا إبليس، تكبّر ورفض.', 'سكن آدم وزوجته حواء الجنة، وأكلا من ثمارها الجميلة، إلا شجرة واحدة نهاهما الله عنها.', 'وسوس الشيطان لهما فأكلا من الشجرة، فندما وقالا: ربنا ظلمنا أنفسنا، فاغفر لنا.', 'فتاب الله عليهما وغفر لهما، وأنزلهما إلى الأرض ليعمراها ويعبدا الله.']::text[]),
  ((select id from public.stories where slug = 'nuh'), array['أرسل الله نوحًا عليه السلام إلى قومه، يدعوهم أن يعبدوا الله وحده.', 'دعاهم نوح سنين طويلة جدًا، بالليل والنهار، وكان صبورًا رحيمًا بهم.', 'لكن أكثرهم لم يسمعوا، وآمن معه عدد قليل فقط.', 'أمر الله نوحًا أن يبني سفينة كبيرة، فبناها، وكان قومه يمرون ويسخرون منه.', 'جاء الطوفان، فركب نوح والمؤمنون، ومن كل حيوان زوجين اثنين.', 'ونجّاهم الله، واستقرت السفينة على جبل الجودي، وخرجوا بسلام.']::text[]),
  ((select id from public.stories where slug = 'ibrahim'), array['كان قوم إبراهيم عليه السلام يعبدون أصنامًا لا تسمع ولا تتكلم.', 'نظر إبراهيم إلى النجم والقمر والشمس، فرآها كلها تغيب، فعرف أن الله هو الخالق العظيم.', 'دعا قومه إلى عبادة الله وحده، فغضبوا وقرروا أن يلقوه في النار.', 'قال الله: يا نار كوني بردًا وسلامًا على إبراهيم، فخرج منها سالمًا.', 'وبنى إبراهيم مع ابنه إسماعيل الكعبة المشرفة، وهما يدعوان: ربنا تقبّل منا.']::text[]),
  ((select id from public.stories where slug = 'ishaq'), array['جاء ضيوف كرام إلى بيت إبراهيم عليه السلام، فأكرمهم وقدّم لهم الطعام.', 'كان الضيوف ملائكة، وبشّروا سارة زوجة إبراهيم بولد اسمه إسحاق.', 'تعجبت سارة لأنها كانت كبيرة في السن، لكن الله على كل شيء قدير.', 'وُلد إسحاق، وكبر ولدًا بارًا بوالديه، يساعدهما ويطيعهما.', 'اختار الله إسحاق نبيًا، وكان صابرًا شاكرًا لله في كل حال.', 'ورزقه الله ابنًا صالحًا هو يعقوب عليه السلام، فكانت عائلة كلها أنبياء.']::text[]),
  ((select id from public.stories where slug = 'yaqub'), array['كان يعقوب عليه السلام نبيًا، وله اثنا عشر ابنًا، منهم يوسف وأخوه الصغير.', 'أخذ الإخوة يوسف ليلعب معهم، ثم عادوا وقالوا: أكله الذئب.', 'حزن يعقوب كثيرًا، لكنه قال: فصبرٌ جميل، والله المستعان.', 'مرت سنين طويلة، وكان يعقوب يدعو الله ولا ييأس أبدًا من رحمته.', 'وفي النهاية جمعه الله بيوسف، وفرح فرحًا عظيمًا، وحمد الله.']::text[]),
  ((select id from public.stories where slug = 'yusuf'), array['رأى يوسف عليه السلام في منامه أحد عشر كوكبًا والشمس والقمر يسجدون له.', 'غار منه إخوته، فألقوه في بئر عميقة، لكن الله كان معه.', 'مرت قافلة فوجدته، وأخذوه إلى مصر، وكبر هناك أمينًا صادقًا.', 'ظُلم يوسف ودخل السجن، فصبر، وكان يفسّر الأحلام بعلم من الله.', 'فسّر حلم الملك عن سبع بقرات، فجعله الملك أمينًا على خزائن مصر.', 'جاء إخوته يطلبون الطعام، فعرفهم وسامحهم وقال: لا تثريب عليكم اليوم.']::text[]),
  ((select id from public.stories where slug = 'musa'), array['وُلد موسى عليه السلام في زمن فرعون الظالم، فألهم الله أمه أن تضعه في صندوق في النهر.', 'حمل النهر الصندوق إلى قصر فرعون، فأحبته امرأة فرعون، وعاد إلى أمه لترضعه.', 'كبر موسى، وكلّمه الله، وجعل عصاه معجزة تتحول إلى حيّة.', 'ذهب موسى وأخوه هارون إلى فرعون، يدعوانه إلى الله، لكنه تكبّر.', 'خرج موسى بالمؤمنين، فلحقهم فرعون حتى وصلوا إلى البحر.', 'ضرب موسى البحر بعصاه بأمر الله، فانشق طريقًا، فعبروا ونجّاهم الله.']::text[]),
  ((select id from public.stories where slug = 'isa'), array['كانت مريم عليها السلام فتاة صالحة تعبد الله، وكان الله يرزقها من فضله.', 'بشّرها الله بولد اسمه عيسى، فوُلد تحت نخلة، وأكلت من رطبها.', 'تكلّم عيسى وهو طفل صغير في المهد وقال: إني عبد الله.', 'أعطاه الله معجزات، فكان يشفي المرضى بإذن الله.', 'دعا عيسى الناس إلى عبادة الله وحده، وكان بارًا بأمه رحيمًا بالجميع.']::text[]);

-- صفحات الدخول والتسجيل
insert into public.site_blocks (key, value) values
  ('auth', '{"login":{"title":"أهلًا بعودتك","subtitle":"سجّل الدخول لمتابعة رحلة طفلك"},"register":{"title":"أنشئ حسابك","subtitle":"ابدأ رحلة طفلك مع فانوس"},"forgot":{"title":"نسيت كلمة المرور؟","subtitle":"اكتب إيميلك وهنبعت لك رابط تغيّرها بيه"},"reset":{"title":"كلمة مرور جديدة","subtitle":"اختار كلمة مرور سهلة عليك وصعبة على غيرك"},"badges":[{"icon":"🛡️","label":"آمن للأطفال","color":"from-sky-400 to-blue-700"},{"icon":"📢","label":"بدون إعلانات","color":"from-rose-400 to-pink-700"},{"icon":"⏰","label":"إلغاء في أي وقت","color":"from-violet-400 to-purple-700"}]}'::jsonb);

-- الخطط
insert into public.plans (slug, title, full_title, price, period, period_label, icon, note, equivalent, badge, tagline, highlighted, trial_days, sort) values
  ('yearly', 'سنوي', 'الخطة السنوية', 899, 'year', 'سنة', '👑', null, 'يعادل ٧٥ جنيها شهريا', 'الأكثر توفيرًا', 'أفضل قيمة لعائلتك', true, 7, 1),
  ('monthly', 'شهري', 'الخطة الشهرية', 179, 'month', 'شهر', '⏰', 'اشتراك شهري مرن', null, null, null, false, 7, 2);

insert into public.site_blocks (key, value) values
  ('subscribe', '{"plans":{"title":"اختر خطتك","subtitle":"٧ أيام تجربة مجانية"},"checkout":{"title":"إتمام الدفع","subtitle":"خطوة واحدة وتبدأ الرحلة"},"features":[{"label":"كل القصص والدروس","icon":"📖"},{"label":"ألعاب وكرتون وأناشيد","icon":"🧸"},{"label":"بدون إعلانات","icon":"🔇"},{"label":"يعمل على كل الأجهزة","icon":"📱"},{"label":"تقارير تقدم لولي الأمر","icon":"📊"}],"methods":[{"key":"card","label":"بطاقة بنكية","desc":"فيزا، ماستركارد، ميزة","icon":"💳"},{"key":"wallet","label":"محافظ إلكترونية","desc":"فودافون كاش، أورانج، وغيرها","icon":"👛"},{"key":"instapay","label":"إنستاباي","desc":"الدفع الفوري عبر تطبيق إنستاباي","icon":"⚡"}],"cta":"ابدأ التجربة المجانية","cancel_note":"الإلغاء في أي وقت","secure_note":"دفع آمن ومشفر","charge_note":"لن يتم الخصم قبل انتهاء التجربة المجانية"}'::jsonb);

-- قسم Fun
insert into public.site_blocks (key, value) values
  ('fun', '{"title":"Fun","tagline":"العب مع *فانوس*","subtitle":"اختر مغامرتك واستمتع باللعب والغناء","featured_title":"مختار لك اليوم","see_all":"عرض الكل"}'::jsonb);
insert into public.fun_sections (slug, title, subtitle, image, search_placeholder, promo, sort) values
  ('songs', 'الأناشيد والأغاني', 'غنِّ مع فانوس', 'fun/hub-songs.webp', null, '{"title": "استمع وغنِّ", "subtitle": "أغاني جديدة كل أسبوع!"}'::jsonb, 1),
  ('cartoons', 'الكرتون', 'شاهد واستمتع مع فانوس', 'fun/hub-cartoons.webp', 'ابحث عن كرتون...', null, 2),
  ('games', 'الألعاب', 'العب واجمع النجوم', 'fun/hub-games.webp', 'ابحث عن لعبة...', null, 3);
insert into public.fun_categories (section, slug, title, image, icon, sort) values
  ('songs', 'islamic', 'أناشيد إسلامية', 'fun/cat-islamic.webp', null, 1),
  ('songs', 'letters', 'أغاني الحروف والأرقام', 'fun/cat-letters.webp', null, 2),
  ('songs', 'english', 'أغاني إنجليزية', 'fun/cat-english.webp', null, 3),
  ('songs', 'habits', 'أناشيد العادات الحلوة', 'fun/cat-habits.webp', null, 4),
  ('songs', 'sleep', 'تهويدات قبل النوم', 'fun/cat-sleep.webp', null, 5),
  ('cartoons', 'adventures', 'مغامرات', null, '🚀', 6),
  ('cartoons', 'funny', 'ضحك', null, '😆', 7),
  ('cartoons', 'daily', 'يوميات', null, '🏠', 8),
  ('cartoons', 'bedtime', 'قبل النوم', null, '🌙', 9),
  ('games', 'memory', 'ذاكرة', null, '🧠', 10),
  ('games', 'puzzles', 'ألغاز', null, '🧩', 11),
  ('games', 'coloring', 'تلوين', null, '🎨', 12),
  ('games', 'races', 'سباقات', null, '🏁', 13);
insert into public.fun_items (section, slug, category, title, subtitle, artist, image, seconds, age_min, age_max, free, rating, badge, featured, sort) values
  ('songs', 'letters', 'letters', 'أنشودة الحروف', 'الحروف الأبجدية', 'فانوس يغني', 'fun/song-letters.webp', 36, 3, 6, true, null, null, true, 1),
  ('songs', 'numbers', 'letters', 'أغنية الأرقام', 'نعدّ من ١ لـ ٥', 'فانوس يغني', 'fun/song-numbers.webp', 34, 3, 7, false, null, null, false, 2),
  ('songs', 'morning', 'habits', 'صباح الخير يا ماما', 'أغنية الصباح', 'فانوس يغني', 'fun/song-morning.webp', 38, 3, 6, false, null, null, false, 3),
  ('songs', 'handwash', 'habits', 'أغسل إيدي', 'عادات النظافة', 'فانوس يغني', 'fun/song-handwash.webp', 32, 3, 7, true, null, null, false, 4),
  ('songs', 'sleep', 'sleep', 'تهويدة النوم', 'قبل النوم', 'فانوس يغني', 'fun/song-sleep.webp', 55, 2, 5, false, null, null, false, 5),
  ('cartoons', 'adventures', 'adventures', 'مغامرات فانوس', null, null, 'fun/cartoon-adventures.webp', 420, 4, 8, true, null, 'حلقة جديدة', true, 6),
  ('cartoons', 'school', 'daily', 'يوم في المدرسة', null, null, 'fun/cartoon-school.webp', 360, 4, 7, false, null, null, false, 7),
  ('cartoons', 'garden', 'funny', 'أصدقاء الحديقة', null, null, 'fun/cartoon-garden.webp', 300, 3, 7, false, null, null, false, 8),
  ('cartoons', 'treasure', 'adventures', 'سرّ الصندوق الذهبي', null, null, 'fun/cartoon-treasure.webp', 480, 6, 10, false, null, null, false, 9),
  ('cartoons', 'kitchen', 'daily', 'مطبخ ماما', null, null, 'fun/cartoon-kitchen.webp', 360, 4, 8, false, null, null, false, 10),
  ('cartoons', 'bedtime', 'bedtime', 'حكاية قبل النوم', null, null, 'fun/cartoon-bedtime.webp', 300, 3, 6, false, null, null, false, 11),
  ('games', 'memory', 'memory', 'لعبة الذاكرة', null, null, 'fun/game-memory.webp', 300, 4, 8, true, 3, null, true, 12),
  ('games', 'puzzle', 'puzzles', 'بازل الصور', null, null, 'fun/game-puzzle.webp', 300, 4, 8, false, 2, null, false, 13),
  ('games', 'stars', 'puzzles', 'صيد النجوم', null, null, 'fun/game-stars.webp', 300, 3, 5, false, 3, null, false, 14),
  ('games', 'race', 'races', 'سباق الأرقام', null, null, 'fun/game-race.webp', 300, 4, 7, false, 2, null, false, 15),
  ('games', 'coloring', 'coloring', 'تلوين الصور', null, null, 'fun/game-coloring.webp', 300, 3, 6, true, 3, null, false, 16),
  ('games', 'maze', 'puzzles', 'متاهة فانوس', null, null, 'fun/game-maze.webp', 300, 5, 8, false, 3, null, false, 17);
insert into public.fun_media (item_id, path, lyrics)
select i.id, v.path, v.lyrics::jsonb from (values
  ('letters', 'letters.mp3', '[{"t": 4.29, "line": "ألف أرنب بيجري بسرعة"}, {"t": 8.57, "line": "باء بطة بتعوم في الميّة"}, {"t": 12.86, "line": "تاء تفاحة حمرا وحلوة"}, {"t": 17.14, "line": "ثاء ثعلب نايم تحت الشجرة"}, {"t": 21.43, "line": "يلا نغني الحروف سوا"}, {"t": 25.71, "line": "مع فانوس نتعلم ونلعب"}]'),
  ('numbers', 'numbers.mp3', '[{"t": 4.0, "line": "واحد شمس بتنوّر الدنيا"}, {"t": 8.0, "line": "اتنين عينين بيشوفوا الألوان"}, {"t": 12.0, "line": "تلاتة بالونات طايرين"}, {"t": 16.0, "line": "أربعة رجلين للكرسي"}, {"t": 20.0, "line": "خمسة صوابع في إيدي"}, {"t": 24.0, "line": "يلا نعدّ تاني من الأول"}]'),
  ('morning', 'morning.mp3', '[{"t": 4.62, "line": "صباح الخير يا ماما"}, {"t": 9.23, "line": "صباح الخير يا بابا"}, {"t": 13.85, "line": "الشمس طلعت والعصافير بتغني"}, {"t": 18.46, "line": "أغسل وشي وأفطر وأضحك"}, {"t": 23.08, "line": "وأقول بسم الله وأبدأ يومي"}, {"t": 27.69, "line": "صباح الخير يا دنيا"}]'),
  ('handwash', 'handwash.mp3', '[{"t": 3.81, "line": "مية وصابون فقاقيع كتير"}, {"t": 7.62, "line": "أفرك إيدي فوق وتحت"}, {"t": 11.43, "line": "بين الصوابع وحوالين الضوافر"}, {"t": 15.24, "line": "أعدّ لحد عشرين وأغسل"}, {"t": 19.05, "line": "أنشّف إيدي بالفوطة النضيفة"}, {"t": 22.86, "line": "إيدي نضيفة وأنا مبسوط"}]'),
  ('sleep', 'sleep.mp3', '[{"t": 6.67, "line": "نام يا حبيبي نام"}, {"t": 13.33, "line": "القمر سهران جنبك"}, {"t": 20.0, "line": "والنجوم بتلمع فوق"}, {"t": 26.67, "line": "فانوس منوّر أوضتك"}, {"t": 33.33, "line": "بكرة يوم جديد وحلو"}, {"t": 40.0, "line": "نام يا حبيبي نام"}]')
) as v(slug, path, lyrics) join public.fun_items i on i.section = 'songs' and i.slug = v.slug;

-- حلقات الكرتون
insert into public.fun_episodes (item_id, number, title)
select i.id, v.n, v.title from (values
  ('adventures', 1, 'الخريطة العجيبة'),
  ('adventures', 2, 'جسر النهر'),
  ('adventures', 3, 'نجمة الليل'),
  ('school', 1, 'أول يوم'),
  ('garden', 1, 'الفراشة الضائعة'),
  ('treasure', 1, 'الصندوق الذهبي'),
  ('treasure', 2, 'مفتاح الكنز'),
  ('kitchen', 1, 'كعكة ماما'),
  ('bedtime', 1, 'القمر النعسان')
) as v(slug, n, title) join public.fun_items i on i.section = 'cartoons' and i.slug = v.slug;
insert into public.fun_episode_scenes (item_id, number, scenes)
select i.id, v.n, v.scenes from (values
  ('adventures', 1, array['في صباح مشمس، وجد فانوس ورقة قديمة تحت شجرة الحديقة.', 'فتحها مع صديقه الثعلب فوجدا خريطة مرسومًا عليها نجمة ذهبية.', 'قال الأرنب: هيا نتبع الخريطة معًا، فالأصدقاء لا يتركون بعضهم!', 'مشوا بين الزهور وعدّوا الأشجار: واحد، اثنان، ثلاثة.', 'وعند الشجرة الثالثة وجدوا علامة تقول: المغامرة تبدأ غدًا!']),
  ('adventures', 2, array['وصل الأصدقاء إلى نهر صغير، ولم يجدوا جسرًا يعبرون عليه.', 'فكّر فانوس وقال: لنجمع الأغصان ونصنع جسرًا بأيدينا.', 'حمل الثعلب الأغصان الكبيرة، وربطها الأرنب بالحبال.', 'تعاونوا جميعًا حتى صار الجسر قويًا وجميلًا.', 'عبروا النهر وهم يضحكون، وتعلموا أن التعاون يجعل الصعب سهلًا.']),
  ('adventures', 3, array['جاء الليل، فأضاء فانوس الطريق بنوره الدافئ.', 'رأى الأصدقاء نجمة لامعة تشير إلى تلّة قريبة.', 'صعدوا التلّة بهدوء، وكل واحد يمسك يد صاحبه.', 'وفي القمة وجدوا صندوقًا صغيرًا فيه رسالة: أنتم كنز بعضكم.', 'ابتسم فانوس وقال: أجمل كنز هو الأصدقاء!']),
  ('school', 1, array['استيقظ سليم مبكرًا وارتدى حقيبته الزرقاء الجديدة.', 'كان خائفًا قليلًا، لكن فانوس قال له: المدرسة مكان جميل للتعلم.', 'في الفصل قابل سليم صديقين جديدين يحبان الرسم مثله.', 'تعلموا معًا الحروف ولعبوا في الفناء.', 'وفي آخر اليوم قال سليم: أريد أن أعود غدًا!']),
  ('garden', 1, array['في الحديقة، رأى الأرنب فراشة صغيرة تبكي فوق زهرة.', 'قالت الفراشة: ضللت طريقي إلى بيتي بين الزهور الحمراء.', 'طار العصفور عاليًا ليبحث، وشمّ الثعلب رائحة الزهور.', 'وجدوا الزهور الحمراء خلف الأرجوحة الكبيرة.', 'شكرتهم الفراشة ورقصت فرحًا بين أصدقائها الجدد.']),
  ('treasure', 1, array['في كهف قديم، وجد فانوس والثعلب صندوقًا ذهبيًا لامعًا.', 'كان الصندوق مغلقًا بقفل عليه أرقام.', 'قرأ فانوس اللغز: اجمع اثنين وثلاثة تجد الرقم.', 'فكّر الثعلب ثم قال: خمسة! وانفتح القفل.', 'وداخل الصندوق وجدا خريطة لمغامرة جديدة.']),
  ('treasure', 2, array['تبع الصديقان الخريطة إلى شاطئ صغير.', 'كان على الرمل ثلاث صخور بألوان مختلفة.', 'قالت الخريطة: المفتاح تحت الصخرة التي لونها مثل السماء.', 'رفعا الصخرة الزرقاء فوجدا مفتاحًا ذهبيًا.', 'قال فانوس: الصبر والتفكير يفتحان كل الأبواب!']),
  ('kitchen', 1, array['قالت ماما: اليوم سنصنع كعكة لجدّتي.', 'غسلت مريم يديها جيدًا، ولبست قبعة الطبّاخ.', 'عدّت ثلاث بيضات، وكوبين من الدقيق، وملعقة سكر.', 'خلطت مريم المكونات بهدوء مع ماما.', 'وعندما زارتهم الجدّة قالت: أجمل كعكة لأنها بالحب!']),
  ('bedtime', 1, array['في الليل، لبست لمى ملابس النوم ونظّفت أسنانها.', 'رأت القمر من النافذة يتثاءب بين النجوم.', 'قال فانوس بصوت هادئ: حتى القمر يحتاج أن يرتاح.', 'قرأت لمى دعاء النوم، وحضنت أرنبها الصغير.', 'ثم أغمضت عينيها، وحلمت بحديقة من النجوم.'])
) as v(slug, n, scenes) join public.fun_items i on i.section = 'cartoons' and i.slug = v.slug;

-- مدة الكرتون = متوسط طول الحلقة (نفس حساب المشغّل: ٣.٥ ثانية على الأقل لكل مشهد)
update public.fun_items i set seconds = sub.secs
from (
  select e.item_id, round(avg(t.secs))::int as secs
  from public.fun_episode_scenes e
  cross join lateral (select sum(greatest(3.5, char_length(s) * 0.085)) as secs from unnest(e.scenes) s) t
  group by e.item_id
) sub
where sub.item_id = i.id;

-- إعدادات الألعاب (كل حاجة في اللعبة جاية من هنا: الكروت والصور والمراحل والوقت)
insert into public.fun_games (item_id, kind, config)
select i.id, v.kind, v.config::jsonb from (values
  ('memory', 'memory', '{"levels": [
      {"cards": ["🦊", "⭐", "🌙", "🎈"], "cols": 4},
      {"cards": ["🦊", "⭐", "🌙", "❤️", "🎈", "🐰"], "cols": 4},
      {"cards": ["🦊", "⭐", "🌙", "❤️", "🎈", "🐰", "🍎", "🐢"], "cols": 4}
    ]}'),
  ('puzzle', 'puzzle', '{"cols": 3, "rows": 2, "images": ["fun/cartoon-adventures.webp", "fun/cartoon-garden.webp", "fun/cartoon-treasure.webp", "stories/nuh-wide.webp"]}'),
  ('stars', 'stars', '{"seconds": 30, "goal": 12, "stars": ["⭐", "🌟", "✨"], "traps": ["🌧️", "🫧"]}'),
  ('race', 'race', '{"count": 10, "seconds": 25}'),
  ('coloring', 'coloring', '{
    "palette": ["#ffd23a", "#ff6fb5", "#ff4d4d", "#ff9b3d", "#5be37a", "#4cc3ff", "#3b5bff", "#c48bff", "#8b5a2b", "#ffffff"],
    "pictures": [
      {"name": "فانوس", "regions": [
        "M100 10a12 12 0 1 1 0 24a12 12 0 1 1 0-24zm0 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12z",
        "M68 36h64l-10 22H78z",
        "M78 58h44l20 42-20 50H78l-20-50z",
        "M90 74h20l10 26-10 32H90l-10-32z",
        "M100 88c9 10 9 22 0 28c-9-6-9-18 0-28z",
        "M72 150h56l8 18H64z",
        "M30 60l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z",
        "M168 110l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"
      ]},
      {"name": "بيت", "regions": [
        "M0 172h200v28H0z",
        "M152 22a20 20 0 1 1 0 40a20 20 0 1 1 0-40z",
        "M24 100l76-58 76 58z",
        "M42 100h116v72H42z",
        "M88 128h26v44H88z",
        "M54 114h24v24H54z",
        "M124 114h24v24h-24z",
        "M128 54h16v-22h-16z"
      ]},
      {"name": "سمكة", "regions": [
        "M84 74c8-24 40-26 50-2z",
        "M156 100l34-30v60z",
        "M34 100c22-44 96-48 124 0c-28 46-102 42-124 0z",
        "M98 62c12 22 12 54 0 76h14c12-22 12-54 0-76z",
        "M58 92a8 8 0 1 0 16 0a8 8 0 1 0-16 0z",
        "M24 52a8 8 0 1 0 16 0a8 8 0 1 0-16 0z",
        "M12 28a5 5 0 1 0 10 0a5 5 0 1 0-10 0z",
        "M0 168c30-12 60 12 100 0s70-12 100 0v32H0z"
      ]}
    ]}'),
  ('maze', 'maze', '{"levels": [
      ["#######", "#S..#*#", "#.#.#.#", "#.#...#", "#.###.#", "#*...E#", "#######"],
      ["#########", "#S....#*#", "#.###.#.#", "#...#...#", "###.###.#", "#*#...#.#", "#.###.#.#", "#.....#E#", "#########"],
      ["###########", "#S..#.....#", "#.#.#.###.#", "#.#...#*#.#", "#.#####.#.#", "#...*.#...#", "###.#.###.#", "#.....#..E#", "###########"]
    ]}')
) as v(slug, kind, config) join public.fun_items i on i.section = 'games' and i.slug = v.slug;

-- تحدي اليوم (واحد لكل يوم في الأسبوع + واحد افتراضي)
insert into public.game_challenges (weekday, item_id, title, body, goal, reward)
select v.wd, i.id, 'تحدي اليوم', v.body, v.goal, v.reward from (values
  (null::int, 'memory', 'العب لعبة الذاكرة واجمع ٥ نجوم لتحصل على هدية!', 5, '🎁'),
  (1, 'coloring', 'لوّن صورتين واجمع ٦ نجوم لتحصل على هدية!', 6, '🎨'),
  (3, 'memory', 'العب لعبة الذاكرة واجمع ٥ نجوم لتحصل على هدية!', 5, '🎁'),
  (5, 'coloring', 'لوّن صورة جميلة واجمع ٣ نجوم لتحصل على هدية!', 3, '🖍️')
) as v(wd, slug, body, goal, reward) join public.fun_items i on i.section = 'games' and i.slug = v.slug;
