(() => {
    'use strict'

    bsCustomFileInput.init();

    // Selektuje sve forme koje imaju klasu 'validated-form'
    const forms = document.querySelectorAll('.validated-form')

    // Petlja kroz sve forme i dodaje event listener za submit
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {
            // Ako forma nije validna prema HTML5 validacijskim atributima
            if (!form.checkValidity()) {
                event.preventDefault() // sprječava slanje forme
                event.stopPropagation() // zaustavlja bubble event
            }

            form.classList.add('was-validated') // dodaje Bootstrap klasu koja prikazuje greške
        }, false)
    })
})()
