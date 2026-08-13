// Strategy Brief Dialog & Toast Notification Component

export function initBriefForm(showToast) {
  const briefDialog = document.getElementById('briefDialog');
  const btnOpenBrief = document.getElementById('btnOpenBrief');
  const btnCloseBrief = document.getElementById('btnCloseBrief');
  const form = document.getElementById('briefForm');

  if (btnOpenBrief && briefDialog) {
    btnOpenBrief.addEventListener('click', () => briefDialog.showModal());
  }

  if (btnCloseBrief && briefDialog) {
    btnCloseBrief.addEventListener('click', () => briefDialog.close());
  }

  if (form && briefDialog) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value;
      const email = document.getElementById('clientEmail').value;
      const promo = document.getElementById('clientPromoCode').value;

      briefDialog.close();
      form.reset();

      let msg = `🚀 Thank you, ${name}! Your Strategy Brief has been received.`;
      if (promo) {
        msg += ` Applied discount code: ${promo}!`;
      }
      showToast(msg);
    });
  }
}
