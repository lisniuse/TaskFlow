import { Injectable } from '@nestjs/common';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SectionsService {
  constructor(private prisma: PrismaService) {}

  create(createSectionDto: CreateSectionDto) {
    return this.prisma.taskSection.create({
        data: createSectionDto
    });
  }

  findAll(teamId?: number) {
    const where = teamId ? { teamId } : {};
    return this.prisma.taskSection.findMany({
        where,
        include: { tasks: true }
    });
  }

  findOne(id: number) {
    return this.prisma.taskSection.findUnique({ where: { id } });
  }

  update(id: number, updateSectionDto: UpdateSectionDto) {
    return this.prisma.taskSection.update({
        where: { id },
        data: updateSectionDto
    });
  }

  remove(id: number) {
    return this.prisma.taskSection.delete({ where: { id } });
  }
}
