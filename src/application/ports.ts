import type { WorkProfile } from "../domain/calculator";
export interface ProfileRepository {
  load(): WorkProfile | null;
  save(profile: WorkProfile): boolean;
  clear(): void;
}
export interface SharePort {
  share(text: string): Promise<boolean>;
}
