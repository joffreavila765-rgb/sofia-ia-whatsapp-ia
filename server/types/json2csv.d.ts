declare module "json2csv" {
  export class Parser {
    constructor(options?: { fields?: string[] });
    parse(rows: Record<string, unknown>[]): string;
  }
}
