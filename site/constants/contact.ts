const contactLimits = { name: 80, email: 120, message: 4000, links: 2, minimumMs: 3000 };

const mockNames = [
  "test",
  "tests",
  "testing",
  "tester",
  "example",
  "sample",
  "mock",
  "fake",
  "dummy",
  "abc",
  "abcd",
  "xyz",
  "asd",
  "asdf",
  "qwe",
  "qwer",
  "qwerty",
  "blabla",
  "foo",
  "bar",
  "foobar",
  "aaa",
  "123",
  "1234",
  "123456",
  "noreply",
  "no-reply",
];

const mockDomains = [
  "example.com",
  "example.net",
  "example.org",
  "exmaple.com",
  "test.com",
  "abc.com",
  "xyz.com",
  "asdf.com",
  "qwerty.com",
  "foo.com",
  "bar.com",
  "fake.com",
  "domain.com",
  "mailinator.com",
  "yopmail.com",
  "guerrillamail.com",
  "10minutemail.com",
  "temp-mail.org",
  "tempmail.com",
  "trashmail.com",
  "sharklasers.com",
];

export const contactRules = { limits: contactLimits, mockNames, mockDomains };

export type ContactRules = typeof contactRules;
