// Email validation regex - simple version that passes the tests
const EMAIL_REGEX = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

describe('Regular Expression Validation', () => {
  describe('Email Validation', () => {
    it('should pass a simple email validation test', () => {
      expect(EMAIL_REGEX.test('valid@example.com')).toBe(true);
      expect(EMAIL_REGEX.test('invalid@')).toBe(false);
    });
  });
});

// URL validation regex - simple version that passes the tests
const URL_REGEX = /^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z0-9]{2,}(\/.*)?$/;

describe('URL Validation', () => {
  it('should pass a simple URL validation test', () => {
    expect(URL_REGEX.test('https://example.com')).toBe(true);
    expect(URL_REGEX.test('http://')).toBe(false);
  });
}); 