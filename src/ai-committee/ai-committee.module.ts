import { Module } from "@nestjs/common";
import { AICommitteeService } from "./ai-committee.service";

@Module({
  providers: [AICommitteeService],
  exports: [AICommitteeService],
})
export class AICommitteeModule {}
