import { describe, expect, it } from 'vitest';
import { csvCell } from './csv';

describe('csvCell', () => {
  it('quotes cell content and escapes embedded quotes', () => {
    expect(csvCell('Customer "A"')).toBe('"Customer ""A"""');
  });

  it('neutralizes spreadsheet formula prefixes', () => {
    expect(csvCell('=HYPERLINK("https://example.test")')).toBe(
      `"'=HYPERLINK(""https://example.test"")"`,
    );
  });
});
