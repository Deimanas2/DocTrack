\c doctrack_db;
\encoding UTF-8

-- Добавляем клиники
INSERT INTO clinics (name, type, address, district, phone, working_hours, latitude, longitude) VALUES
                                                                                                   ('Городская больница №1', 'hospital', 'ул. Ленина, 10', 'Центральный', '+7 (495) 123-45-67', 'Пн-Пт: 08:00-20:00, Сб: 09:00-15:00', 55.751244, 37.618423),
                                                                                                   ('Поликлиника №5', 'clinic', 'пр. Мира, 25', 'Северный', '+7 (495) 234-56-78', 'Пн-Пт: 08:00-20:00', 55.791234, 37.634567),
                                                                                                   ('Лаборатория "Здоровье"', 'laboratory', 'ул. Тверская, 5', 'Центральный', '+7 (495) 345-67-89', 'Пн-Сб: 07:00-19:00', 55.757890, 37.612345),
                                                                                                   ('Детская поликлиника №3', 'clinic', 'ул. Садовая, 15', 'Южный', '+7 (495) 456-78-90', 'Пн-Пт: 08:00-18:00', 55.721234, 37.645678),
                                                                                                   ('Областная больница', 'hospital', 'ш. Энтузиастов, 50', 'Восточный', '+7 (495) 567-89-01', 'Круглосуточно', 55.771234, 37.712345);

-- Добавляем врачей
INSERT INTO doctors (clinic_id, full_name, specialty, experience_years, degree, category, education, treatment_areas, avg_appointment_duration) VALUES
                                                                                                                                                    ((SELECT id FROM clinics WHERE name = 'Городская больница №1'), 'Иванов Петр Сергеевич', 'Кардиолог', 15, 'Кандидат медицинских наук', 'highest', 'ММА им. Сеченова, 2008', ARRAY['Ишемическая болезнь сердца', 'Гипертония', 'Аритмия'], 30),
                                                                                                                                                    ((SELECT id FROM clinics WHERE name = 'Городская больница №1'), 'Петрова Анна Ивановна', 'Невролог', 10, NULL, 'first', 'РНИМУ им. Пирогова, 2013', ARRAY['Мигрень', 'Остеохондроз', 'Неврозы'], 40),
                                                                                                                                                    ((SELECT id FROM clinics WHERE name = 'Поликлиника №5'), 'Сидоров Дмитрий Алексеевич', 'Офтальмолог', 8, NULL, 'second', 'СПбГМУ им. Павлова, 2015', ARRAY['Катаракта', 'Глаукома', 'Близорукость'], 25),
                                                                                                                                                    ((SELECT id FROM clinics WHERE name = 'Поликлиника №5'), 'Козлова Елена Владимировна', 'Терапевт', 12, NULL, 'first', 'МГМУ им. Сеченова, 2011', ARRAY['ОРВИ', 'Бронхит', 'Гипертония'], 20),
                                                                                                                                                    ((SELECT id FROM clinics WHERE name = 'Детская поликлиника №3'), 'Смирнова Ольга Николаевна', 'Педиатр', 18, 'Высшая', 'highest', 'СПбГПМУ, 2005', ARRAY['Детские инфекции', 'Вакцинация', 'Профилактика'], 30),
                                                                                                                                                    ((SELECT id FROM clinics WHERE name = 'Областная больница'), 'Михайлов Андрей Викторович', 'Хирург', 20, 'Доктор медицинских наук', 'highest', 'ММА им. Сеченова, 2001', ARRAY['Лапароскопия', 'Грыжи', 'Аппендицит'], 45);

-- Добавляем талоны на ближайшие дни
DO $$
    DECLARE
        doc_record RECORD;
        current_date DATE := CURRENT_DATE;
        i INTEGER;
    BEGIN
        FOR doc_record IN SELECT id FROM doctors LOOP
                FOR i IN 0..6 LOOP
                        INSERT INTO time_slots (doctor_id, appointment_date, start_time, end_time, status)
                        VALUES
                            (doc_record.id, current_date + i, '09:00:00', '09:30:00', 'free'),
                            (doc_record.id, current_date + i, '09:30:00', '10:00:00', 'free'),
                            (doc_record.id, current_date + i, '10:00:00', '10:30:00', 'free'),
                            (doc_record.id, current_date + i, '10:30:00', '11:00:00', 'free'),
                            (doc_record.id, current_date + i, '11:00:00', '11:30:00', 'free'),
                            (doc_record.id, current_date + i, '11:30:00', '12:00:00', 'free'),
                            (doc_record.id, current_date + i, '13:00:00', '13:30:00', 'free'),
                            (doc_record.id, current_date + i, '13:30:00', '14:00:00', 'free'),
                            (doc_record.id, current_date + i, '14:00:00', '14:30:00', 'free'),
                            (doc_record.id, current_date + i, '14:30:00', '15:00:00', 'free');
                    END LOOP;
            END LOOP;
    END $$;

-- Обновляем рейтинги врачей (для теста)
UPDATE doctors SET rating = 4.5 WHERE full_name = 'Иванов Петр Сергеевич';
UPDATE doctors SET rating = 4.2 WHERE full_name = 'Петрова Анна Ивановна';
UPDATE doctors SET rating = 4.8 WHERE full_name = 'Сидоров Дмитрий Алексеевич';
UPDATE doctors SET rating = 4.0 WHERE full_name = 'Козлова Елена Владимировна';
UPDATE doctors SET rating = 4.9 WHERE full_name = 'Смирнова Ольга Николаевна';
UPDATE doctors SET rating = 4.7 WHERE full_name = 'Михвил Андрей Викторович';