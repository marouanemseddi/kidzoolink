
using kidzoolink.models.entities;
using Microsoft.EntityFrameworkCore;


namespace kidzoolink.data
{
    public class ApplicationDbContext : DbContext

    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<Adress> adresses { get; set; }
      
        public DbSet<ClassRoom> classRooms { get; set; }
        public DbSet<ForgetPassword> forgetPasswords { get; set; }
        

        public DbSet<kid> kids { get; set; }
        public DbSet<Parent> parents { get; set; }
       
        public DbSet<Teacher> teachers { get; set; }
        public DbSet<user> users { get; set; }
        public DbSet<VerifiedEmail> verifiedEmails { get; set; }
        public object user { get; internal set; }
        public DbSet<Invoice> Invoices => Set<Invoice>();
        public DbSet<InvoiceLine> InvoiceLines => Set<InvoiceLine>();
        public DbSet<Payment> Payments => Set<Payment>();
        public DbSet<Client> Clients { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {

            modelBuilder.Entity<user>()
                .Property(u => u.role)
                .HasConversion<string>();
        
            modelBuilder.Ignore<Parent>();
            modelBuilder.Ignore<Teacher>();
           
            // total de ligne calculé = Quantity * UnitPrice
            modelBuilder.Entity<InvoiceLine>()
                .Property(l => l.LineTotal)
                .HasComputedColumnSql("[Quantity] * [UnitPrice]");

            // cascade delete : Invoice → Lines & Payments
            //modelBuilder.Entity<Invoice>()
            //    .HasMany(i => i.Lines)
            //    .WithOne(l => l.Invoice)
            //    .HasForeignKey(l => l.InvoiceId)
            //    .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<ForgetPassword>()
    .HasOne(fp => fp.user)
    .WithMany()
    .HasForeignKey(fp => fp.userId)
    .OnDelete(DeleteBehavior.Restrict); // ou .NoAction si tu es en EF Core 5+

            //modelBuilder.Entity<Invoice>()
            //    //.HasMany(i => i.Payments)
            //    .WithOne(p => p.Invoice)
            //    .HasForeignKey(p => p.InvoiceId)
            //    .OnDelete(DeleteBehavior.Cascade);

            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Client>().ToTable("Clients");
            modelBuilder.Entity<user>().ToTable("Users");
            modelBuilder.Entity<user>()
                .HasOne(u => u.Adresses)
                .WithOne(a => a.user)
                .HasForeignKey<Adress>(a => a.userId);

            modelBuilder.Entity<user>()
                .HasOne(u => u.VerifiedEmail)
                .WithOne(v => v.user)
                .HasForeignKey<VerifiedEmail>(v => v.userId);

            modelBuilder.Entity<user>()
                .HasOne(u => u.forgetPassword)
                .WithOne(f => f.user)
                .HasForeignKey<ForgetPassword>(f => f.userId);  
        }
    }
    }

