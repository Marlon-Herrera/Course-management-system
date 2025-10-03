import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Course } from './course/entities/course.entity';
import { Student } from './course/entities/student.entity';

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [Course, Student],
  synchronize: true,
});

async function run() {
  await ds.initialize();
  const courseRepo = ds.getRepository(Course);
  const studentRepo = ds.getRepository(Student);

  const existing = await courseRepo.find({ take: 1 });
  let course = existing[0];
  if (!course) {
    course = courseRepo.create({ name: 'Introducción a Nest & React', description: 'Curso demo', maxStudents: 10 });
    await courseRepo.save(course);
  }

  const students = [
    { name: 'Juan', email: 'juan@gmail.com' },
    { name: 'Ana', email: 'ana@outlook.com' },
    { name: 'Luis', email: 'luis@yahoo.com' },
    { name: 'Marta', email: 'marta@hotmail.com' },
    { name: 'Sofía', email: 'sofia@company.com' },
  ];

  for (const s of students) {
    const exists = await studentRepo.findOne({ where: { email: s.email } });
    if (!exists) {
      const domain = '@' + s.email.split('@')[1];
      const st = studentRepo.create({ ...s, emailDomain: domain, course, courseId: course.id });
      await studentRepo.save(st);
    }
  }
  console.log('Seed completo');
  await ds.destroy();
}

run().catch((e) => { console.error(e); process.exit(1); });
