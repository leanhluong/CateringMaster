namespace CateringMaster_Web.ViewModels.MenuVM
{
    public class MenuNoteVM
    {
        public Guid MenuNoteID { get; set; }
        public DateTime MenuStartDate { get; set; }
        public DateTime MenuEndDate { get; set; }
        public Guid CustomerID { get; set; }
        public int NumberNote { get; set; }
        public List<NoteVM> Notes { get; set; }

    }
    public class MenuNoteInsertVM
    {
        public Guid MenuNoteID { get; set; }
        public string Content { get; set; }

    }
}
