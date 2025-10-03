import { Column, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Course } from './course.entity';

@Entity({ name: 'students' })
@Index(['courseId']) // índice para acelerar búsqueda por curso
export class Student {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column()
  emailDomain: string;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (c) => c.students, { onDelete: 'CASCADE' })
  course: Course;
}
