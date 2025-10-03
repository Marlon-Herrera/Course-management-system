import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Student } from './entities/student.entity';
import { CreateCourseDto } from './dtos/create-course.dto';
import { UpdateCourseDto } from './dtos/update-course.dto';
import { CreateStudentDto } from './dtos/create-student.dto';
import { DiversityCacheService } from '../shared/diversity-cache.service';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course) private courseRepo: Repository<Course>,
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    private diversityCache: DiversityCacheService,
  ) {}

  private async getSingleCourseEntity(withStudents = true): Promise<Course | null> {
    const list = await this.courseRepo.find({
      relations: withStudents ? ['students'] : [],
      take: 1,
    });
    return list[0] ?? null;
  }


  async createCourse(dto: CreateCourseDto) {
    const existing = await this.getSingleCourseEntity(false);
    if (existing) throw new BadRequestException('Ya existe un curso en el sistema');
    const course = this.courseRepo.create({ ...dto });
    return this.courseRepo.save(course);
  }

  async getCourse() {
    const course = await this.getSingleCourseEntity(true);
    if (!course) {
      return { id: null, name: null, description: null, maxStudents: null, students: [], diversityIndex: 0, diversityMeta: { uniqueDomains: 0, total: 0 } };
    }
    const cacheKey = `course:${course.id}:diversity`;
    const cached = this.diversityCache.get(cacheKey);
    if (cached) {
      return { ...course, diversityIndex: Math.round(cached.value * 100) / 100, diversityMeta: cached.meta };
    }
    const total = course.students?.length || 0;
    const domains = new Set((course.students || []).map((s) => s.emailDomain));
    const index = total === 0 ? 0 : (domains.size / total) * 100;
    const meta = { uniqueDomains: domains.size, total };
    this.diversityCache.set(cacheKey, index, meta);
    return { ...course, diversityIndex: Math.round(index * 100) / 100, diversityMeta: meta };
  }

  async updateCourse(dto: UpdateCourseDto) {
    const course = await this.getSingleCourseEntity(false);
    if (!course) throw new NotFoundException('Course not found');
    Object.assign(course, dto);
    const saved = await this.courseRepo.save(course);
    this.diversityCache.del(`course:${course.id}:diversity`);
    return saved;
  }

  async deleteCourse() {
    const course = await this.getSingleCourseEntity(false);
    if (!course) throw new NotFoundException('Course not found');
    await this.courseRepo.remove(course);
    this.diversityCache.clear();
    return { deleted: true };
  }

  async addStudent(dto: CreateStudentDto) {
    const course = await this.getSingleCourseEntity(true);
    if (!course) throw new NotFoundException('Course not found');
    if ((course.students?.length || 0) >= course.maxStudents) {
      throw new BadRequestException('Cupo máximo alcanzado');
    }
    const domain = this.extractDomain(dto.email);
    const student = this.studentRepo.create({
      name: dto.name,
      email: dto.email,
      emailDomain: domain,
      course,
      courseId: course.id,
    });
    const saved = await this.studentRepo.save(student);
    this.diversityCache.del(`course:${course.id}:diversity`);
    return saved;
  }

  async listStudents() {
    const course = await this.getSingleCourseEntity(true);
    if (!course) throw new NotFoundException('Course not found');
    return course.students || [];
  }

  async removeStudent(id: string) {
    const student = await this.studentRepo.findOne({ where: { id } });
    if (!student) throw new NotFoundException('Student not found');
    await this.studentRepo.remove(student);
    this.diversityCache.del(`course:${student.courseId}:diversity`);
    return { deleted: true };
  }

  private extractDomain(email: string) {
    const parts = email.split('@');
    return parts.length > 1 ? '@' + parts.slice(1).join('@') : '';
  }
}
