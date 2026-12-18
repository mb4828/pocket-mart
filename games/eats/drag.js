// Keep native button clicks for taps and keyboard activation. A drag owns the
// following pointer click, even when the player drops outside a valid target.
export function draggableFood(button, getDrag) {
  let drag
  let suppressClick = false
  button.addEventListener(
    'click',
    (event) => {
      if (suppressClick && event.detail) {
        event.stopImmediatePropagation()
        event.preventDefault()
      }
      suppressClick = false
    },
    true,
  )
  button.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0 || drag) return
    suppressClick = false
    const food = getDrag()
    if (!food) return
    button.setPointerCapture(event.pointerId)
    drag = { ...food, id: event.pointerId, x: event.clientX, y: event.clientY }
  }
  function hit(event) {
    return drag.targets.find(({ element }) => {
      const r = element.getBoundingClientRect()
      return (
        event.clientX >= r.left &&
        event.clientX <= r.right &&
        event.clientY >= r.top &&
        event.clientY <= r.bottom
      )
    })
  }
  button.onpointermove = (event) => {
    if (drag?.id !== event.pointerId) return
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return
      suppressClick = true
      drag.ghost = drag.image.cloneNode()
      drag.ghost.className = 'drag-food'
      document.body.append(drag.ghost)
      for (const { element } of drag.targets) element.classList.add('target')
    }
    drag.ghost.style.left = event.clientX + 'px'
    drag.ghost.style.top = event.clientY + 'px'
    const target = hit(event)
    for (const item of drag.targets)
      item.element.classList.toggle('over', item === target)
  }
  function end(event) {
    if (drag?.id !== event.pointerId) return
    const target = drag.ghost && event.type === 'pointerup' && hit(event)
    drag.ghost?.remove()
    for (const { element } of drag.targets)
      element.classList.remove('target', 'over')
    drag = null
    if (target) target.drop()
  }
  button.onpointerup =
    button.onpointercancel =
    button.onlostpointercapture =
      end
}
