// The five change tasks of a change shaped like the real ECR-RND-00028, as a
// pretend Windchill would return them. Attribute names are the real ones (read 2026-12-07).
type Row = Record<string, unknown>;

export const hlaTask = (number: string, name: string, hla: string | null, requirements: unknown, verification: unknown): Row => ({
  Number: number,
  Name: name,
  ObjectType: 'HLA - Design Change Task',
  HighLevelAssemblyPartString: hla,
  IsRequirementsGettingImpacted: requirements,
  IsVerificationGettingImpacted: verification,
});

export const otherTask = (number: string, name: string, type: string): Row => ({ Number: number, Name: name, ObjectType: type });

export function exampleTasks(): Row[] {
  return [
    otherTask('10090', 'Generic ECR 28 - U system Design Change Task', 'Generic - Design Change Task'),
    hlaTask('10086', 'Lnm U system - ECR 28', 'U SYSTEM', 'Yes', 'Yes'),
    hlaTask('10087', 'Trolley update for ECR 28', 'TROLLEY', 'Yes', 'No'),
    otherTask('10089', 'ECR 28 - U system Process Engineering Change Task', 'Process Engineering Change Task'),
    otherTask('10088', 'Risk Change Task', 'Risk Change Task'),
  ];
}
