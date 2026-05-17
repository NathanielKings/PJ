function addTask() {
    const title = input.trim()
    if (!title) return
    const id = String(idRef.current++)
    setTasks(prev => [
      ...prev,
      { id, title, column: 'Now', createdAt: Date.now() },
    ])
    setInput('')
    setAnnouncement(`Task "${title}" added to Now.`)
  }

  The addTask function, is used to add task to the list.
  The function runs when a user clicks the add button. 
  it creates the task, creates a unique id for the task, adds it to the task list, and then clears the input field. 

if the trim() is removed, the function stil runs but will allow empty task titles to be added to the list.