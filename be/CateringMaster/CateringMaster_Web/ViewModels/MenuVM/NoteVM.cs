namespace CateringMaster_Web.ViewModels.MenuVM
{
    public class NoteVM
    {
        public Guid MenuNoteID { get; set; }
        public int NoteID { get; set; }
        public Guid CreatedBy { get; set; }
		public string FullName { get; set; }
		public DateTime CreatedDate { get; set; }
		public string Content { get; set; }
    }
}
