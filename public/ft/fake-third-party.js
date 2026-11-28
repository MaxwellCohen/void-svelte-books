// Stand-in third-party script for the third-party-scripts feature test.
window.__fakeThirdParty = { ranAt: Date.now(), readyState: document.readyState };
document.documentElement.setAttribute('data-fake-third-party', 'ran');
